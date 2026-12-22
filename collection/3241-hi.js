window.pixelBatch("3241-hi",[
function(){
const veterinarian_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 動物病院の獣医
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c4a78", "b": "#2a68a0", "c": "#3e88c8", "d": "#62a8e0", "e": "#90c8f4", "F": "#3a2214", "G": "#5a3a22", "H": "#7e5232", "I": "#a0703e", "L": "#14304e", "M": "#1c4468", "N": "#285c88", "O": "#3a76a4", "P": "#3a2c34", "Q": "#584a54", "R": "#7a6a74", "j": "#8c96b4", "k": "#b4bdd6", "l": "#d4daec", "m": "#eef1fa", "n": "#ffffff", "p": "#ffa8bc", "y": "#5a5a68", "z": "#c8ccd8" };
  const furT = (x, y, u, v, t) => t + (sn(x * 0.5, y * 0.5) - 0.5) * 0.1 + (hn(x * 5, y * 7) > 0.95 ? 0.07 : 0);
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const blink = (f % 48) >= 21 && (f % 48) <= 22;
    const stroke = 2.4 + 2.4 * Math.sin(ph * 2);
    const hx = 25;
    human({
      cx: 24, blink, hair: "FGHI", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
      mid() {
        Poly([[hx - 4, 28], [hx + 4, 28], [hx, 34]], "u", { flat: true });
        Poly([[hx - 4, 28], [hx - 1, 28], [hx, 31], [hx - 3, 29.5]], "v", { flat: true });
        Rect(hx + 3, 38, 5, 4, "b"); Rect(hx + 3, 38, 5, 1, "e");
        // 聴診器
        Oseg(hx - 3.5, 29, hx - 5.5, 38, 0.8, 0.8, "y", "K");
        Oseg(hx + 3.5, 29, hx + 6, 36, 0.8, 0.8, "y", "K");
        Oseg(hx - 5.5, 38, hx - 1, 42, 0.8, 0.8, "y", "K");
        Oseg(hx + 6, 36, hx + 1, 42, 0.8, 0.8, "y", "K");
        Oell(hx - 1, 43.5, 2.2, 2.2, "yzz");
        limb(hx + 7, 31, hx + 16, 43, 3, "abcde");
        // 抱かれた白猫
        const cx = 41, cy = 39;
        const tp_ = [[cx + 6, cy + 5], [cx + 11, cy + 7], [cx + 14, cy + 3], [cx + 14 + 1.5 * Math.sin(ph * 2), cy - 3]];
        Chain(tp_, [2.2, 2.2, 2, 1.7], "klmn", "K");
        Oell(cx, cy, 8.4, 6.6, "jklmn", "K", furT);
        Oell(cx + 6, cy - 6.5, 5.6, 5, "jklmn", "K", furT);
        Opoly([[cx + 2.5, cy - 8.5], [cx + 3.6, cy - 13.5], [cx + 7, cy - 10]], "m");
        Opoly([[cx + 8, cy - 10.5], [cx + 11.5, cy - 13.5], [cx + 11.8, cy - 8]], "m");
        Poly([[cx + 4, cy - 10], [cx + 4.4, cy - 12], [cx + 6, cy - 10.5]], "p", { flat: true });
        Poly([[cx + 9.3, cy - 10.5], [cx + 11, cy - 12], [cx + 11, cy - 9.5]], "p", { flat: true });
        Rect(cx + 5, cy - 6.5, 1, 2, "K"); Rect(cx + 9, cy - 6.5, 1, 2, "K");
        Rect(cx + 7, cy - 4, 1, 1, "p"); Rect(cx + 6, cy - 3, 3, 1, "j");
      },
      arms() {
        limb(hx - 5, 31, hx - 1.5, 43, 3, "abcde");
        limb(hx - 1.5, 43, hx + 13 + stroke, 35.5, 2.8, "abcde");
        hand(hx + 13.5 + stroke, 34.8, "stuv");
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return veterinarian_hi;
},
function(){
const hairstylist_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 美容師
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "f": "#4a2c1c", "g": "#6e4228", "h": "#94602f", "i": "#c08848", "A": "#14101c", "B": "#2a2438", "C": "#403852", "D": "#5a5070", "L": "#24242c", "M": "#34343e", "N": "#4a4a58", "O": "#62627a", "P": "#1c1620", "Q": "#3a3038", "R": "#584c56", "y": "#6a3a1c", "z": "#a0642c", "w": "#d09048", "S": "#8a94a8", "T": "#d0d8e4", "U": "#ffffff" };
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const blink = f === 30 || f === 31;
    const open = 0.04 + 0.3 * (0.5 - 0.5 * Math.cos(ph * 2 + 0.6));
    const cx = 22, hx = cx + 1;
    human({
      cx, blink, hair: "fghi", style: "long", top: "abcde", pants: "LMNO", shoes: "PQR",
      back() {
        limb(cx + 7, 31, cx + 13, 41, 3, "abcde");
        Oseg(cx + 12, 41.5, cx + 22, 41.5, 1, 1, "BC", "K");
        for (let i = 0; i < 5; i++) Rect(cx + 13 + i * 2, 42.5, 1, 2, "A");
        hand(cx + 12.5, 41.5, "stuv");
      },
      mid() {
        Rr(cx - 8, 32, cx + 8, 48, 3, "ABCD");
        Seg(cx - 6, 29, cx - 6.5, 33, 1, 1, "C"); Seg(cx + 6, 29, cx + 6.5, 33, 1, 1, "C");
        Rect(cx - 5, 36, 6, 4, "B"); Rect(cx - 5, 36, 6, 1, "D");
        Rect(cx - 9, 42, 19, 2, "y"); Rect(cx - 9, 42, 19, 1, "w");
        Rr(cx + 2, 43, cx + 9, 53, 1.5, "yzw");
        Rect(cx + 4, 46, 3, 1, "w");
        Seg(cx + 5, 43, cx + 5.5, 39, 0.8, 0.8, "S");
      },
      arms() {
        limb(cx - 5, 31, cx - 1, 41, 3, "abcde");
        limb(cx - 1, 41, cx + 14, 33, 2.8, "abcde");
        const qx = cx + 19, qy = 31.5;
        Oell(qx - 5.5, qy - 1.5, 2.4, 2.4, "SSTU", "K");
        Oell(qx - 4.5, qy + 3, 2.4, 2.4, "SSTU", "K");
        Pix(qx - 5.5, qy - 1.5, "K"); Pix(qx - 4.5, qy + 3, "K");
        const a1 = -0.12 - open, a2 = -0.12 + open;
        Ol("K", () => {
          Seg(qx - 1, qy, qx + 11 * Math.cos(a1), qy + 11 * Math.sin(a1), 1.4, 0.5, "T");
          Seg(qx - 1, qy + 0.5, qx + 11 * Math.cos(a2), qy + 0.5 + 11 * Math.sin(a2), 1.4, 0.5, "S");
        });
        Oell(qx, qy + 0.3, 1.4, 1.4, "STU");
        hand(cx + 14, 33.2, "stuv");
      },
      front() { Glint(hx - 8, 14, "i"); }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return hairstylist_hi;
},
function(){
const flightattendant_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 客室乗務員
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#101c3c", "b": "#1c2e5a", "c": "#2c4482", "d": "#4062a8", "e": "#6a8ad0", "F": "#8c1020", "G": "#c41c30", "H": "#f04050", "j": "#1c1420", "k": "#342838", "l": "#4e3e52", "m": "#6a566e", "S": "#aab4cc", "T": "#dce2f0", "U": "#ffffff", "P": "#2a1018", "Q": "#4a1c28", "R": "#6a2c3c", "y": "#c8a020", "z": "#ffe060" };
  function scene(f) {
    const t = f / N;
    const blink = f === 36 || f === 37;
    const ext = kf(t, [[0, 0], [0.12, 0], [0.4, 1], [0.7, 1], [0.92, 0], [1, 0]]);
    const cx = 25, hx = cx + 1;
    human({
      cx, bob: 1, blink, hair: "jklm", style: "short", skirt: true, top: "abcde", hem: 47, shoes: "PQR", legSkin: "stuv",
      back() { limb(cx + 7, 31, cx + 9, 43, 3, "abcde"); hand(cx + 9.3, 44, "STU"); },
      mid() {
        Poly([[cx - 9.5, 44], [cx + 9.5, 44], [cx + 12, 55], [cx - 12, 55]], "abcde", { fn: (lx, ly) => 1 - (lx - cx + 12) / 24 * 0.85 + (Math.floor((lx + 40) / 3) % 2 ? 0.08 : -0.05) });
        Ell(cx, 44.5, 9, 1.5, "b");
        Poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u", { flat: true });
        Poly([[cx - 6, 28], [cx - 2, 28], [cx + 1, 34], [cx - 2, 36]], "d");
        Poly([[cx + 6, 28], [cx + 2, 28], [cx - 1, 34], [cx + 2, 36]], "c");
        Opoly([[cx - 4, 29], [cx - 0.5, 31.5], [cx - 4.5, 34.5]], "G", "F");
        Opoly([[cx + 4, 29], [cx + 0.5, 31.5], [cx + 4.5, 34.5]], "H", "F");
        Oell(cx, 31.5, 1.6, 1.6, "GGH", "F");
        Rect(cx - 3, 38, 1, 1, "z"); Rect(cx - 3, 42, 1, 1, "z");
      },
      arms() {
        const hxp = cx + 3 + 13 * ext, hyp = 35 + 1.5 * ext;
        limb(cx - 5, 31, cx - 3 + 3 * ext, 41 - 3 * ext, 3, "abcde");
        limb(cx - 3 + 3 * ext, 41 - 3 * ext, hxp, hyp, 2.7, "abcde");
        Rect(hxp - 2, hyp + 1, 5, 1, "c");
        hand(hxp + 0.5, hyp - 0.2, "STU");
      },
      front() {
        Ol("K", () => Ell(hx - 1, 9.5, 9.4, 4.2, "abcd"));
        Rect(hx - 9, 10, 17, 2, "F"); Rect(hx - 9, 10, 17, 1, "G");
        Rect(hx + 3, 7, 3, 3, "y"); Rect(hx + 3, 7, 3, 1, "z");
        Poly([[hx - 11, 12], [hx + 11, 12], [hx + 9, 13.5], [hx - 9, 13.5]], "a", { flat: true });
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return flightattendant_hi;
},
function(){
const photographer_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // カメラマン
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#6a5a38", "b": "#8a7648", "c": "#a8945c", "d": "#c8b278", "e": "#e4d098", "F": "#26262e", "G": "#3a3a46", "H": "#545462", "L": "#4a3820", "M": "#684e2c", "N": "#866638", "O": "#a68248", "f": "#2a1c14", "g": "#4a3224", "h": "#6e4a32", "i": "#8e6444", "P": "#2a1c18", "Q": "#4a342a", "R": "#6a5040", "j": "#1c2c58", "k": "#2c448c", "l": "#4468bc", "m": "#161620", "n": "#2a2a36", "o": "#444456", "p": "#6a6a84", "y": "#9ad8ff", "z": "#fff6c0" };
  function scene(f) {
    const blink = f === 8 || f === 9;
    const flash = f >= 28 && f <= 33;
    const press = flash && f <= 30 ? 1 : 0;
    const cx = 19, hx = cx + 1, hy = 18;
    human({
      cx, blink, hair: "fghi", style: "short", bangs: 6, top: "FGH", pants: "LMNO", shoes: "PQR",
      back() { limb(cx + 7, 31, cx + 18, 30, 3, "FGH"); },
      mid() {
        Rr(cx - 9.5, 29, cx - 3, 46, 3, "abcde"); Rr(cx + 3, 29, cx + 9.5, 46, 3, "abcde");
        Rect(cx - 8, 38, 4, 4, "b"); Rect(cx - 8, 38, 4, 1, "e");
        Rect(cx + 4, 38, 4, 4, "b"); Rect(cx + 4, 38, 4, 1, "e");
        Rect(cx - 9, 44, 19, 1, "a"); Rect(cx - 6, 30, 1, 1, "e");
      },
      arms() {
        limb(cx - 5, 31, cx + 2, 43, 3, "FGH");
        limb(cx + 2, 43, hx + 9, hy + 10 + press, 2.7, "FGH");
      },
      front() {
        Ol("K", () => Ell(hx - 1.5, hy - 5, 10.6, 6.2, "jkl"));
        Poly([[hx - 12, hy - 4], [hx - 8, hy - 8], [hx - 7, hy - 2.5]], "j", { flat: true });
        Rect(hx - 12, hy - 4, 5, 1, "l"); Rect(hx - 3, hy - 10, 2, 1, "l");
        const dy = press;
        Rr(hx + 4, hy + dy - 1, hx + 19, hy + dy + 9, 1.8, "mnop");
        Rect(hx + 6, hy + dy - 4, 4, 3, "n"); Rect(hx + 6, hy + dy - 4, 4, 1, "p");
        Rect(hx + 13, hy + dy - 3, 3, 2, "o");
        Rr(hx + 19, hy + dy, hx + 26, hy + dy + 8, 1.2, "mno");
        Ell(hx + 25.5, hy + dy + 4, 1.4, 3, "y");
        Rect(hx + 25, hy + dy + 2, 1, 2, "W");
        Rect(hx + 22, hy + dy, 1, 8, "H");
        Rect(hx + 6, hy + dy + 1, 9, 1, "p");
        hand(hx + 9, hy + 10.5 + press, "stuv"); hand(hx + 19, hy + 10.5, "stuv");
        if (flash) { const r = f <= 30 ? 5 : f === 31 ? 3 : 2; Spark(hx + 27, hy + dy + 4, r, "W", "z"); }
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return photographer_hi;
},
function(){
const reporter_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 現場レポーター
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8a7452", "b": "#a89068", "c": "#c6ae84", "d": "#e0c9a0", "e": "#f4e4c0", "L": "#14224a", "M": "#1e3468", "N": "#2c4a8c", "O": "#4264b0", "f": "#2a1c24", "g": "#46303c", "h": "#684858", "i": "#8c6678", "P": "#3a2018", "Q": "#5a382c", "R": "#7a5444", "j": "#2c58b0", "k": "#4688e0", "l": "#8cc4ff", "m": "#d8dce8", "n": "#ffffff", "y": "#f0d860", "z": "#ffee98", "S": "#8a94a8", "T": "#d0d8e4" };
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const blink = f === 40 || f === 41;
    const mouth = (f % 8 < 4) ? 1 : 0;
    const push = 1.5 + 1.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph * 2 - 0.8);
    const cx = 21, hx = cx + 1, hy = 18;
    const tail = [[hx - 8, hy - 3], [hx - 12, hy], [hx - 14 + sway * 2, hy + 5], [hx - 14 + sway * 3.5, hy + 10], [hx - 13 + sway * 4.5, hy + 14]];
    human({
      cx, blink, mouth, hair: "fghi", style: "short", tail, top: "abcde", pants: "LMNO", shoes: "PQR",
      back() { limb(cx + 7, 31, cx + 13, 41, 3, "abcde"); },
      mid() {
        Poly([[cx - 4, 28], [cx + 4, 28], [cx, 35]], "n", { flat: true });
        Poly([[cx - 6, 28], [cx - 3, 28], [cx + 1, 34], [cx - 2, 40]], "c");
        Poly([[cx + 6, 28], [cx + 3, 28], [cx - 1, 34], [cx + 2, 40]], "b");
        Rect(cx - 7, 40, 4, 4, "b"); Rect(cx - 7, 40, 4, 1, "e");
        Rect(cx - 1, 40, 1, 6, "a");
        const nx = cx + 11, ny = 38;
        Ol("K", () => Rect(nx, ny, 9, 11, "n"));
        Rect(nx + 1, ny + 3, 7, 1, "m"); Rect(nx + 1, ny + 5, 7, 1, "m"); Rect(nx + 1, ny + 7, 5, 1, "m");
        for (let i = 0; i < 4; i++) Rect(nx + 1 + i * 2, ny - 1, 1, 3, "S");
        Rect(nx, ny + 10, 9, 1, "T");
        hand(cx + 13, 43.5, "stuv");
      },
      arms() {
        limb(cx - 5, 31, cx + 2, 41, 3, "abcde");
        limb(cx + 2, 41, hx + 11 + push, 30.5, 2.8, "abcde");
        const mx = hx + 12 + push, my = 30;
        Oseg(mx - 1, my + 1, mx + 6, my - 3, 1.6, 1.6, "jkl", "K");
        Oell(mx + 8.5, my - 4.6, 3.6, 3.6, "jklm", "K");
        Rect(mx + 7, my - 6.5, 2, 1, "n");
        hand(mx - 0.5, my + 1, "stuv");
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return reporter_hi;
},
function(){
const architect_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 建築家
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "F": "#7a0c1c", "G": "#b8182c", "H": "#e84458", "L": "#2a2a34", "M": "#3c3c4a", "N": "#54546a", "O": "#6e6e88", "f": "#241c18", "g": "#3e302a", "h": "#5c4a40", "i": "#7c665a", "P": "#3a2418", "Q": "#5a382a", "R": "#7a5240", "j": "#1c3c78", "k": "#2c5cb0", "l": "#5c8ee0", "m": "#a8c8ff", "y": "#a8742c", "z": "#e0a850", "w": "#ffd890" };
  function scene(f) {
    const t = f / N;
    const blink = f === 38 || f === 39;
    const tap = kf(t, [[0, 0], [0.3, 0], [0.38, 1], [0.44, 0], [0.5, 0], [1, 0]]);
    const cx = 30, hx = cx + 1;
    human({
      cx, blink, glasses: true, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
      mid() {
        Poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u", { flat: true });
        Poly([[cx - 5, 28], [cx - 1.5, 28], [cx, 33], [cx - 3, 31]], "e");
        Poly([[cx + 5, 28], [cx + 1.5, 28], [cx, 33], [cx + 3, 31]], "d");
        for (const dx of [-5, 3.5]) { Rect(cx + dx, 29, 2, 18, "G"); Rect(cx + dx, 29, 1, 18, "H"); }
        Rect(cx - 6, 46, 4, 2, "F"); Rect(cx + 2.5, 46, 4, 2, "F");
        Oseg(cx - 14, 57, cx - 10, 32, 3.8, 3.8, "jkl", "K");
        Oell(cx - 10, 32, 3.8, 2, "mmm", "K");
        Rect(cx - 15, 49, 2, 8, "m"); Rect(cx - 12, 39, 4, 1, "j");
        Oseg(cx - 17, 58, cx - 15, 40, 1, 1, "z", "K");
        Seg(cx - 17, 58, cx - 15.2, 41, 0.5, 0.5, "w");
        limb(cx + 7, 31, cx + 8, 44, 3, "abcde");
      },
      arms() {
        const hxp = cx - 9, hyp = 37 + 3 * tap;
        limb(cx - 6, 31, cx - 3, 41, 3, "abcde");
        limb(cx - 3, 41, hxp, hyp, 2.8, "abcde");
        hand(hxp - 0.5, hyp, "stuv");
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return architect_hi;
},
function(){
const lawyer_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 弁護士
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#101c3c", "b": "#1c2e5a", "c": "#2c4482", "d": "#4062a8", "e": "#6a8ad0", "F": "#7a0c1c", "G": "#b8182c", "H": "#e84458", "L": "#101c3c", "M": "#1c2e5a", "N": "#2c4482", "O": "#4062a8", "f": "#241c18", "g": "#3e302a", "h": "#5c4a40", "i": "#7c665a", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "I": "#4a2814", "J": "#6e4020", "j": "#92602c", "k": "#bc8444", "y": "#c8a020", "z": "#ffe060", "w": "#fff6c0" };
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const blink = f === 26 || f === 27;
    const sw = Math.sin(ph) * 0.9;
    const cx = 24;
    human({
      cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
      back() { limb(cx + 7, 31, cx + 9, 44, 3, "abcde"); },
      mid() {
        Poly([[cx - 4.5, 28], [cx + 4.5, 28], [cx, 38]], "e");
        Poly([[cx - 6, 28], [cx - 2.5, 28], [cx + 1.5, 37], [cx - 3, 41]], "c");
        Poly([[cx + 6, 28], [cx + 2.5, 28], [cx - 1.5, 37], [cx + 3, 41]], "b");
        Poly([[cx - 1.4, 30], [cx + 1.4, 30], [cx + 2, 33], [cx, 36], [cx - 2, 33]], "H");
        Poly([[cx - 1.4, 34], [cx + 1.4, 34], [cx + 2.2, 44], [cx, 46], [cx - 2.2, 44]], "G");
        Rect(cx - 1, 34, 1, 10, "H");
        Oell(cx - 5.5, 36, 1.7, 1.7, "yzw", "a");
        Rect(cx - 8, 44, 16, 1, "a");
      },
      arms() {
        const hxp = cx - 1 + sw * 0.4, hyp = 48;
        limb(cx - 5, 31, cx - 3, 40, 3, "abcde");
        limb(cx - 3, 40, hxp, hyp, 2.8, "abcde");
        const bx = cx - 9 + sw, by = 50;
        Oseg(bx + 5, by - 0.5, bx + 7, by - 3, 0.7, 0.7, "y", "K");
        Oseg(bx + 7, by - 3, bx + 11, by - 3, 0.7, 0.7, "y", "K");
        Oseg(bx + 11, by - 3, bx + 13, by - 0.5, 0.7, 0.7, "y", "K");
        Rr(bx, by, bx + 18, by + 10.5, 2, "IJjk");
        Rect(bx + 7, by + 3, 4, 3, "y"); Rect(bx + 7, by + 3, 4, 1, "z");
        Rect(bx + 1, by + 5, 16, 1, "I");
        hand(hxp, hyp - 0.5, "stuv");
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return lawyer_hi;
},
function(){
const judge_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 裁判官
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#0c0a14", "b": "#1c1828", "c": "#2e2840", "d": "#463e5c", "e": "#625a7c", "f": "#8a94ac", "g": "#b4bcd0", "h": "#dce2f0", "i": "#ffffff", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "I": "#4a2814", "J": "#6e4020", "j": "#92602c", "k": "#bc8444", "n": "#d8dce8", "o": "#ffffff" };
  function scene(f) {
    const t = f / N;
    const blink = (f >= 30 && f <= 33);
    const swing = kf(t, [[0, 0.1], [0.2, -1.0], [0.35, -1.0], [0.45, 0.35], [0.5, 0.35], [0.56, 0.1], [0.7, 0.1], [1, 0.1]]);
    const cx = 26, hx = cx + 1;
    human({
      cx, blink, hair: "ghi", style: "short", bangs: -1, top: "abcde", pants: "abcd", shoes: "PQR", hem: 49,
      behindFace() { for (const d of [[-10, 5], [-10.5, 10], [-8, 14]]) Oell(hx + d[0], 18 + d[1] - 4, 3.4, 3.4, "fghi", "K"); },
      back() { limb(cx - 7, 31, cx - 11, 45, 4.2, "abcde"); },
      mid() {
        Poly([[cx - 10, 44], [cx + 10, 44], [cx + 14, 58], [cx - 14, 58]], "abcde", { fn: (lx, ly) => 1 - (lx - cx + 14) / 28 * 0.9 + (Math.floor((lx + 60) / 4) % 2 ? 0.07 : -0.05) });
        Ell(cx, 44.5, 10, 1.6, "b");
        Poly([[cx - 4, 28], [cx + 4, 28], [cx + 2.5, 31], [cx - 2.5, 31]], "u", { flat: true });
        Opoly([[cx - 4.5, 29], [cx - 0.5, 30], [cx - 1.5, 41], [cx - 5.5, 39]], "h", "g");
        Opoly([[cx + 4.5, 29], [cx + 0.5, 30], [cx + 1.5, 41], [cx + 5.5, 39]], "h", "g");
        for (const y of [33, 36, 39]) { Rect(cx - 4, y, 2, 1, "f"); Rect(cx + 2, y, 2, 1, "f"); }
      },
      arms() {
        const qx = cx + 14, qy = 38;
        limb(cx + 5, 31, cx + 11, 40, 4.2, "abcde");
        xf(swing, qx, qy, 0, 0);
        Ol("K", () => Seg(qx, qy + 3, qx, qy - 9, 1.1, 1.1, "j"));
        Rr(qx - 2.4, qy - 14, qx + 2.4, qy - 6.5, 1.5, "IJjk");
        Rect(qx - 2.4, qy - 12, 4.8, 1, "k");
        xf(0, 0, 0, 0, 0);
        hand(qx, qy + 1.2, "stuv");
        if (f >= 21 && f <= 25) { Glint(qx + 8, qy - 3, "i"); Glint(qx + 9, qy - 2, "h"); Glint(qx + 8, qy - 1, "i"); Glint(qx + 11, qy - 3, "h"); }
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return judge_hi;
},
function(){
const dentist_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // 歯科医師
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#1c5a7c", "b": "#2c7aa0", "c": "#4a9cc4", "d": "#74bee0", "e": "#a8def4", "f": "#201c28", "g": "#3a3444", "h": "#584e64", "i": "#78687c", "L": "#2c5a78", "M": "#3e7a9c", "N": "#5898ba", "O": "#78b4d4", "P": "#3a3a46", "Q": "#5a5a68", "R": "#7c7c8e", "S": "#8a94a8", "T": "#d0d8e4", "U": "#ffffff", "y": "#fff2a0", "z": "#ffe060", "w": "#fffce0", "j": "#8cd0f0" };
  function scene(f) {
    const t = f / N;
    const blink = f === 12 || f === 13;
    const lampOn = f % 24 < 14;
    const tilt = kf(t, [[0, 0], [0.3, 0], [0.5, 0.55], [0.7, 0.55], [0.9, 0], [1, 0]]);
    const cx = 23, hx = cx + 1;
    human({
      cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
      back() { limb(cx + 7, 31, cx + 9, 44, 3, "abcde"); hand(cx + 9, 45, "stuv"); },
      mid() {
        Poly([[cx - 4, 28], [cx + 4, 28], [cx, 34]], "u", { flat: true });
        Poly([[cx - 5.5, 28], [cx - 1.5, 28], [cx + 1, 34], [cx - 2, 36]], "d");
        Poly([[cx + 5.5, 28], [cx + 1.5, 28], [cx - 1, 34], [cx + 2, 36]], "c");
        Rect(cx - 8, 39, 5, 5, "b"); Rect(cx - 8, 39, 5, 1, "e");
        Rect(cx - 7, 36, 1, 3, "S"); Rect(cx - 6, 36, 1, 2, "W");
        Rect(cx + 4, 42, 1, 1, "e");
      },
      arms() {
        const qx = cx + 14, qy = 35.5;
        limb(cx - 5, 31, cx + 1, 41, 3, "abcde");
        limb(cx + 1, 41, qx, qy, 2.8, "abcde");
        xf(-tilt * 0.9, qx, qy, 0, 0);
        Oseg(qx + 1, qy - 1, qx + 8, qy - 6, 0.9, 0.9, "S", "K");
        Oell(qx + 10, qy - 7.6, 3.3, 3.3, "SjTU", "K");
        Pix(qx + 8.5, qy - 9.5, "U");
        xf(0, 0, 0, 0, 0);
        hand(qx, qy + 0.5, "stuv");
      },
      front() {
        Rr(hx - 9.5, 9.5, hx + 10.5, 11.6, 1, "TTU");
        Oell(hx + 4.5, 9.6, 3.6, 3.4, lampOn ? "zyww" : "STTU", "K");
        if (lampOn) { Glint(hx + 10, 6, "w"); Glint(hx + 12, 5, "y"); Glint(hx + 12, 8, "w"); Glint(hx + 8, 3, "w"); }
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return dentist_hi;
},
function(){
const sommelier_hi = (() => {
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
          if (o.over && !B[y * S + x]) continue;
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
  function rrect(x0, y0, x1, y1, rad, rp, o) {
    o = o || {};
    if (o.ol) rrect(x0 - 1.1, y0 - 1.1, x1 + 1.1, y1 + 1.1, rad + 1.1, [o.ol], {});
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, rd = Math.min(rad, hw, hh);
    const dz = o.dz == null ? 0.5 : o.dz, cyl = o.cyl == null ? 1 : o.cyl, tex = o.tex, bias = o.bias || 0;
    for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) {
      const pxx = x + 0.5, pyy = y + 0.5;
      const dx = Math.abs(pxx - cx) - (hw - rd), dy = Math.abs(pyy - cy) - (hh - rd);
      const sd = Math.hypot(dx > 0 ? dx : 0, dy > 0 ? dy : 0) + Math.min(Math.max(dx, dy), 0) - rd;
      if (sd > 0) continue;
      const dep = -sd, u = (pxx - cx) / hw, v = (pyy - cy) / hh;
      let t = 0.66 - 0.3 * cyl * u - 0.1 * v + bias;
      if (dep < 3) t -= (3 - dep) / 3 * 0.16;
      if (dep < 1.5 && (u < -0.4 || v < -0.7)) t += 0.1;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  // @people  右向き・全身の人物を描く共通部品（座標は 68 マス基準を 2.4 倍して描画）
  const Z = 2.4;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, OLM = 0;
  const KC = () => C(PAL.K);
  function xf(a, ox, oy, tx, ty) { CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0; }
  function tp(x, y) { const dx = x - OX, dy = y - OY; return [(OX + TX + dx * CA - dy * SA) * Z, (OY + TY + dx * SA + dy * CA) * Z]; }
  const _pc = {};
  function ramp32(n, cs) { const r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function PR(s) {
    if (typeof s !== "string") return s;
    let r = _pc[s];
    if (!r) {
      const cs = [...s].map(ch => C(PAL[ch]));
      r = cs.length === 1 ? [cs[0]] : ramp32(cs.length === 2 ? 5 : cs.length === 3 ? 7 : 8, cs);
      _pc[s] = r;
    }
    return r;
  }
  function kf(t, k) { for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0] && t <= k[i + 1][0]) { const u = sm((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; }
  function Ol(c, fn) { OLM = c; fn(); OLM = 0; }
  const olc_ = () => OLM ? C(PAL[OLM]) : null;
  function cloth(x, y, u, v, t) { return t + (((x + y) & 1) ? 0.018 : -0.018) + (sn(x * 0.35, y * 0.35) - 0.5) * 0.07 + 0.035 * Math.sin(x * 0.42 + y * 0.09); }
  function skinT(x, y, u, v, t) { return t + (sn(x * 0.3, y * 0.3) - 0.5) * 0.05; }
  function Ell(x, y, rx, ry, c, over, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: olc_(), over: !!over, tex }); }
  function Oell(x, y, rx, ry, c, oc, tex) { const p = tp(x, y); ell(p[0], p[1], rx * Z, ry * Z, PR(c), { rot: Math.atan2(SA, CA), ol: C(PAL[oc || "K"]), tex }); }
  function Seg(x0, y0, x1, y1, r0, r1, c, over, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: olc_(), over: !!over, tex }); }
  function Oseg(x0, y0, x1, y1, r0, r1, c, oc, tex) { const a = tp(x0, y0), b = tp(x1, y1); cap(a[0], a[1], b[0], b[1], r0 * Z, r1 * Z, PR(c), { ol: C(PAL[oc || "K"]), tex }); }
  function Poly(pts, c, o) {
    o = o || {};
    const q = pts.map(p => tp(p[0], p[1]));
    const rp = PR(c);
    if (o.fn) poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: (x, y, l, r) => o.fn(x / Z, y / Z, x, y) + ((o.noTex) ? 0 : (cloth(x, y, 0, 0, 0))) });
    else poly(q, rp, { ol: o.ol ? C(PAL[o.ol]) : olc_(), fn: o.flat ? () => 0.7 : null });
  }
  function Opoly(pts, c, oc) { Poly(pts, c, { ol: oc || "K" }); }
  function Rr(x0, y0, x1, y1, r, c, o) {
    const rp = PR(c);
    if (Math.abs(SA) > 1e-6) {
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => tp(p[0], p[1]));
      poly(pts, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]) });
      return;
    }
    const a = tp(x0, y0), b = tp(x1, y1);
    rrect(a[0], a[1], b[0], b[1], r * Z, rp, { ol: o === 0 ? olc_() : C(PAL[o || "K"]), tex: c.length > 1 ? cloth : null });
  }
  function Rect(x, y, w, h, c, over) {
    const a = tp(x, y);
    const wd = Math.max(1, Math.round(w * Z)), ht = Math.max(1, Math.round(h * Z));
    const col = PR(c)[0];
    if (OLM) rect(a[0] - 1, a[1] - 1, wd + 2, ht + 2, C(PAL[OLM]));
    rect(a[0], a[1], wd, ht, col);
  }
  function Glint(x, y, c) { const a = tp(x, y); const r = PR(c); rect(a[0], a[1], 2, 2, r[r.length - 1]); }
  function Spark(x, y, r, c, c2) { const a = tp(x, y); spark(Math.round(a[0]), Math.round(a[1]), Math.round(r * Z * 0.8), PR(c)[0], PR(c2 || c)[0]); }
  function Chain(P, R, c, oc) {
    const q = P.map(p => tp(p[0], p[1]));
    chain(q, R.map(r => r * Z), PR(c), { ol: oc === 0 ? 0 : C(PAL[oc || "K"]) });
  }
  function Ring(cx, cy, rx, ry, th, c) {
    const a = tp(cx, cy), col = PR(c)[0];
    for (let y = Math.floor(a[1] - ry * Z - 2); y <= a[1] + ry * Z + 2; y++) for (let x = Math.floor(a[0] - rx * Z - 2); x <= a[0] + rx * Z + 2; x++) {
      const nx = (x + 0.5 - a[0]) / (rx * Z), ny = (y + 0.5 - a[1]) / (ry * Z), d = nx * nx + ny * ny;
      if (d < 1 && d > 1 - th) px(x, y, col);
    }
  }
  function Pix(x, y, c) { const a = tp(x, y); rect(a[0], a[1], 2, 2, PR(c)[0]); }
  function limb(x0, y0, x1, y1, r, c) { Oseg(x0, y0, x1, y1, r, r * 0.9, c, "K", cloth); }
  function hand(x, y, skin) { Oell(x, y, 2.4, 2.4, skin || "stuv", "K", skinT); const a = tp(x - 0.6, y - 0.8); rect(a[0], a[1], 2, 1, PR(skin || "stuv").slice(-1)[0]); }
  function eye(ex, ey, blink, big, iris) {
    if (blink) { Seg(ex - 1.7, ey + 1.5, ex + 1.7, ey + 1.5, 0.45, 0.45, "K"); return; }
    const rx = big ? 1.9 : 1.5, ry = big ? 2.7 : 2.3;
    Ell(ex, ey, rx, ry, "K");
    const ir = PR(iris || "r"); const a = tp(ex, ey + 0.9);
    ell(a[0], a[1], rx * Z * 0.78, ry * Z * 0.55, [ir[0], ir[2], ir[ir.length - 1]], { rim: 0, dz: 0.2 });
    const g = tp(ex - 0.8, ey - 1.4); rect(g[0], g[1], 2, 2, C("#ffffff"));
    const g2 = tp(ex + 0.5, ey + 1.2); px(g2[0], g2[1], C("#ffffff"));
  }
  function face(hx, hy, o) {
    const sk = o.skin || "stuv";
    Ol("K", () => Ell(hx + 0.5, hy + 1.2, 9.6, 9, sk, false, skinT));
    Oell(hx - 4.5, hy + 2, 1.8, 2.4, "tu", "s");
    const ea = tp(hx - 4.3, hy + 2.3); px(ea[0], ea[1], C(PAL.s)); px(ea[0] + 1, ea[1] + 2, C(PAL.s));
    if (o.hair && o.bangs !== 0) {
      const hr = o.hair, b = o.bangs || 0;
      const pts = [[hx - 11, hy - 12], [hx + 11, hy - 12], [hx + 11, hy - 4.5 + b], [hx + 6.5, hy - 2.6 + b], [hx + 1.5, hy - 5.5 + b], [hx - 3, hy - 2 + b], [hx - 11, hy + 3]];
      const q = pts.map(p => tp(p[0], p[1])), rp = PR(hr);
      poly(q, rp, { over: true, fn: (x, y) => {
        const lx = x / Z, ly = y / Z;
        const t = (1 - (lx - hx + 10) / 22 * 0.7 + (hy - ly) / 40) * 0.95;
        return t * 0.9 + 0.08 * Math.sin(x * 0.55 + y * 0.22) + (sn(x * 0.9, y * 0.18) - 0.5) * 0.12 + (ly < hy - 6 && lx < hx + 2 && lx > hx - 6 ? 0.12 : 0);
      } });
      // 前髪の下端のふち
      for (let i = 0; i < q.length - 1; i++) if (i > 1 && i < 6) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], PR(hr)[1]);
    }
    const blink = o.blink;
    eye(hx + 3.4, hy + 1.6, blink, !o.glasses, o.iris);
    eye(hx + 8.4, hy + 1.6, blink, !o.glasses, o.iris);
    if (o.glasses) {
      Ring(hx + 3.4, hy + 1.6, 3.9, 3.5, 0.36, "K"); Ring(hx + 8.4, hy + 1.6, 3.9, 3.5, 0.36, "K");
      Seg(hx + 6.4, hy + 0.8, hx + 6.9, hy + 0.8, 0.5, 0.5, "K");
      Seg(hx - 0.5, hy + 0.8, hx - 3.5, hy + 1.8, 0.5, 0.5, "K");
      Glint(hx + 1.5, hy - 0.5, "W");
    }
    if (!blink) {
      Seg(hx + 1.6, hy - 2.6, hx + 5, hy - 3, 0.5, 0.4, o.brow || "r");
      Seg(hx + 7, hy - 3, hx + 10, hy - 2.4, 0.4, 0.5, o.brow || "r");
    }
    Ell(hx + 3.6, hy + 6.2, 2.2, 1.2, "ux", false);
    Pix(hx + 10.8, hy + 3.8, "s");
    if (o.mouth) { Ell(hx + 8, hy + 7, 1.8 + o.mouth * 0.3, 1 + o.mouth, "q"); Pix(hx + 7.5, hy + 7.2, "x"); }
    else Seg(hx + 6.8, hy + 7.4, hx + 9.4, hy + 7, 0.5, 0.5, "q");
  }
  function hairBack(hx, hy, o) {
    const hr = o.hair, tex = (x, y, u, v, t) => t + 0.07 * Math.sin(x * 0.5 + y * 0.2 + u * 2) + (sn(x * 0.8, y * 0.2) - 0.5) * 0.1;
    if (o.style === "long") Ol("K", () => Ell(hx - 5, hy + 9, 8.6, 11.5, hr, false, tex));
    if (o.style === "bun") Ol("K", () => Ell(hx - 7, hy - 10, 4.6, 4.6, hr, false, tex));
    if (o.tail) Chain(o.tail, o.tail.map((p, i) => 3 - i * 0.35), hr, "K");
    Ol("K", () => Ell(hx - 1, hy - 1.2, 11.4, 10.8, hr, false, tex));
  }
  function human(o) {
    const cx = o.cx, hx = cx + 1, hy = 18, legSkin = o.legSkin || "stuv";
    xf(0, 0, 0, 0, 0);
    if (o.skirt) { Rr(cx + 0.5, 50, cx + 6, 58, 2, legSkin); Rr(cx - 6.5, 50, cx - 1, 58, 2, legSkin); }
    else { Rr(cx + 0.5, 44, cx + 7.5, 58, 2.5, o.pants); Rr(cx - 7, 44, cx - 0.5, 58, 2.5, o.pants); }
    Rr(cx + 0.5, 57, cx + 11, 62, 2.4, o.shoes); Rr(cx - 7, 57, cx + 4.5, 62, 2.4, o.shoes);
    const sole = tp(cx - 7, 61.3); rect(sole[0] + 2, sole[1], Math.round(11 * Z) - 3, 2, C("#1a1014"));
    xf(0, 0, 0, 0, o.bob || 0);
    if (o.back) o.back();
    Rr(cx - 9.5, 28, cx + 9.5, o.hem || 47, 4, o.top);
    if (o.mid) o.mid();
    if (o.arms) o.arms();
    hairBack(hx, hy, o);
    if (o.behindFace) o.behindFace();
    face(hx, hy, o);
    if (o.front) o.front();
    xf(0, 0, 0, 0, 0);
  }
  // ソムリエ
  const N = 48;
  const PAL = { "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "q": "#8a3a3a", "r": "#5a3322", "s": "#b97652", "t": "#dc9a74", "u": "#f4bd96", "v": "#ffdcbc", "a": "#8c96b4", "b": "#b4bdd6", "c": "#d4daec", "d": "#eef1fa", "e": "#ffffff", "F": "#14101c", "G": "#2a2438", "H": "#403852", "I": "#5a5070", "f": "#2a2024", "g": "#463238", "h": "#664a50", "i": "#886a70", "L": "#1c1a24", "M": "#2c2a38", "N": "#403e52", "O": "#585670", "P": "#1c1416", "Q": "#382a2e", "R": "#584448", "y": "#c8a020", "z": "#ffe060", "w": "#fff6c0", "j": "#7a0a24", "k": "#b8123a", "l": "#e0305a", "m": "#d4ecf8", "n": "#f4fbff" };
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const blink = f === 6 || f === 7;
    const swirl = kf(t, [[0, 0], [0.15, 0], [0.5, 1], [0.8, 0], [1, 0]]);
    const gx = 2.2 * Math.sin(ph * 2) * swirl, gy = 1.2 * Math.cos(ph * 2) * swirl - 1.2 * swirl;
    const cx = 23;
    human({
      cx, blink, hair: "fghi", style: "short", top: "abcde", pants: "LMNO", shoes: "PQR",
      back() { limb(cx + 7, 31, cx + 9, 44, 3, "abcde"); },
      mid() {
        Poly([[cx - 9.5, 29], [cx - 3, 29], [cx - 0.5, 38], [cx - 3, 46], [cx - 9.5, 46]], "FGH", { fn: lx => (lx - cx + 9.5) / 12.6 });
        Poly([[cx + 9.5, 29], [cx + 3, 29], [cx + 0.5, 38], [cx + 3, 46], [cx + 9.5, 46]], "FGH", { fn: lx => 1 - (cx + 9.5 - lx) / 14 });
        Poly([[cx - 3.5, 28], [cx + 3.5, 28], [cx, 33]], "u", { flat: true });
        Poly([[cx, 30.5], [cx - 3.2, 29], [cx - 3.2, 32.2]], "F");
        Poly([[cx, 30.5], [cx + 3.2, 29], [cx + 3.2, 32.2]], "G");
        Rect(cx - 0.5, 30, 2, 2, "H");
        Rect(cx + 3, 39, 4, 1, "G");
        Oell(cx + 5.5, 35, 1.8, 1.8, "yzw", "F");
        Poly([[cx - 8, 43], [cx + 8, 43], [cx + 9, 58], [cx - 9, 58]], "abcde", { ol: "b", fn: lx => 1 - (lx - cx + 9) / 18 * 0.75 });
        Rect(cx - 8, 43, 17, 2, "b"); Rect(cx - 8, 43, 17, 1, "e");
        Rect(cx + 7, 44, 1, 13, "b"); Rect(cx - 8, 56, 17, 2, "b");
      },
      arms() {
        const qx = cx + 14, qy = 35.5;
        limb(cx - 5, 31, cx + 1, 41, 3, "FGHI");
        limb(cx + 1, 41, qx, qy, 2.8, "abcde");
        const g0 = qx + 1 + gx, g1 = qy - 6 + gy;
        Oell(g0 + 2, g1 - 1, 5.2, 5.6, "mmnn", "K");
        Seg(g0 + 2, g1 + 4, qx + 1.4, qy - 1, 0.5, 0.5, "m");
        Oseg(qx - 1, qy + 1, qx + 3.5, qy + 1, 0.8, 0.8, "m", "K");
        // ワインの面
        const lv = g1 + 0.5 + 0.6 * Math.sin(ph * 4) * swirl, a = tp(g0 + 2, g1 - 1);
        const wr = PR("jkl");
        for (let y = Math.floor(a[1] - 5.6 * Z); y <= a[1] + 5.6 * Z; y++) for (let x = Math.floor(a[0] - 5.2 * Z); x <= a[0] + 5.2 * Z; x++) {
          const nx = (x + 0.5 - a[0]) / (5.2 * Z), ny = (y + 0.5 - a[1]) / (5.6 * Z), ly = (y + 0.5) / Z;
          if (nx * nx + ny * ny >= 0.78 || ly < lv) continue;
          px(x, y, ly < lv + 1.2 ? wr[7] : nx < -0.1 ? wr[3] : wr[1]);
        }
        Glint(g0 - 1, g1 - 4, "W");
        hand(qx, qy + 0.8, "stuv");
      }
    });
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return sommelier_hi;
}
]);
