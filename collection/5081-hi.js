window.pixelBatch("5081-hi",[
function(){
const crocus_bloom_hi = (() => {
const N = 64;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const grass = bake(() => {
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 6.5, y = 40 + (i * 7) % 9, d = i % 2 ? 3 : -3;
    curve(bez([x, 56], [x + d * 0.2, 48], [x + d, y], 6), 0.7, 0.15, "mno");
    curve(bez([x + 1.4, 56], [x + 1.4 + d * 0.3, 50], [x + 1 + d, y + 2], 5), 0.4, 0.1, "nop");
  }
});
const petalBack = P(["#3b2466", "#6a3ea8", "#9a68dc"], (i, j) => (sin(i * 0.9 + vn(i * 0.1, j * 0.1) * 3) > 0.8 ? -0.14 : 0));
const petalFront = P(["#4c2c84", "#6a3ea8", "#9a68dc", "#cfa6ff"], (i, j) => (sin(i * 0.85 + vn(i * 0.12, j * 0.08) * 3) > 0.82 ? -0.15 : 0));
function flower(cx, cy, s, o) {
  const sp = o * 5 * s, front2 = 1 - o * 0.45;
  part(() => {
    poly([[cx - 3 * s, cy + 6 * s], [cx - 8 * s - sp * 0.5, cy - 4 * s], [cx - 7 * s - sp * 0.45, cy - 9 * s + sp * 0.3], [cx - 5 * s - sp * 0.4, cy - 12 * s + sp * 0.4], [cx - 2.4 * s, cy - 9 * s], [cx - s, cy - 5 * s]], petalBack);
    poly([[cx + 3 * s, cy + 6 * s], [cx + 8 * s + sp * 0.5, cy - 4 * s], [cx + 7 * s + sp * 0.45, cy - 9 * s + sp * 0.3], [cx + 5 * s + sp * 0.4, cy - 12 * s + sp * 0.4], [cx + 2.4 * s, cy - 9 * s], [cx + s, cy - 5 * s]], petalBack);
    ell(cx, cy - 6 * s, 4.5 * s, 8 * s, petalBack);
    line(cx, cy - 13 * s, cx, cy - 6 * s, "v", 1);
  });
  if (o > 0.15) {
    part(() => {
      const h = (4 + o * 6) * s;
      seg(cx, cy, cx, cy - h, 1, 1, "XZZ");
      seg(cx - 1, cy - 1, cx - 3 * s, cy - h + 2, 0.6, 1.2, "Xkl");
      seg(cx + 1, cy - 1, cx + 3 * s, cy - h + 2, 0.6, 1.2, "cZk");
      dot(cx, cy - h - 1, "Y", 3); dot(cx - 3 * s, cy - h + 1.6, "l", 2);
    }, "u");
  }
  part(() => {
    poly([[cx, cy + 8 * s], [cx - 6 * s - sp * 0.6, cy + 2 * s], [cx - 7.4 * s - sp * 0.9, cy - 3 * s * front2], [cx - 7 * s - sp, cy - 8 * s * front2], [cx - 3 * s - sp * 0.5, cy - 5 * s * front2], [cx, cy + 2 * s]], petalFront);
  }, "u");
  part(() => {
    poly([[cx, cy + 8 * s], [cx + 6 * s + sp * 0.6, cy + 2 * s], [cx + 7.4 * s + sp * 0.9, cy - 3 * s * front2], [cx + 7 * s + sp, cy - 8 * s * front2], [cx + 3 * s + sp * 0.5, cy - 5 * s * front2], [cx, cy + 2 * s]], petalFront);
  }, "u");
  line(cx - 2 * s, cy + 4 * s, cx - 5.6 * s - sp * 0.8, cy - 4 * s * front2, "v", 1);
  line(cx + 2 * s, cy + 4 * s, cx + 5.6 * s + sp * 0.8, cy - 4 * s * front2, "v", 1);
  part(() => { ell(cx, cy + 3 * s + o * s, 3.6 * s, 6 * s - o * 2 * s, petalFront); }, "u");
  line(cx, cy + 1 * s + o * 2, cx, cy + 6 * s, "v", 1);
  line(cx - 1.8 * s, cy + 1 * s + o * 2, cx - 2.2 * s, cy + 4 * s, "x", 1);
}
const stems = bake(() => {
  part(() => {
    seg(34, 36, 34, 55, 1.6, 2, "Jpp");
    seg(17, 42, 20, 56, 1.4, 1.8, "Jpp");
    seg(52, 41, 48, 56, 1.4, 1.8, "Jpp");
  });
});
const snow = bake(() => {
  part(() => {
    const s = P(["#8f92b4", "#a7a8c0", "#d9dce8", "#ffffff"], "soft");
    ell(34, 58, 30, 7, s); ell(19, 56, 11, 5, s); ell(47, 56, 13, 5, s);
  });
  for (let i = 0; i < 40; i++) dot(8 + hash(i, 1) % 53, 55 + hash(i, 2) % 9, i % 3 ? "W" : "t", 1);
  for (const x of [20, 34, 48]) {
    line(x - 3.4, 54, x + 3.4, 54, "A", 2); line(x - 3, 55, x + 3, 55, "z", 1);
    part(() => {
      seg(x - 2, 55, x - 5, 49, 1.1, 0.3, "nop");
      seg(x + 2, 55, x + 5, 50, 1.1, 0.3, "mno");
    });
  }
  for (const [x, y] of [[12, 57], [27, 60], [42, 58], [55, 60]]) { dot(x, y, "t", 2); dot(x + 0.5, y - 0.5, "W", 1); }
});
function scene(f, t) {
  back(() => put(grass));
  put(stems);
  flower(34, 27, 1.25, 0.5 - 0.5 * cos(t));
  flower(15, 39, 0.95, 0.5 - 0.5 * cos(t - 0.9));
  flower(53, 38, 0.95, 0.5 - 0.5 * cos(t - 1.8));
  put(snow);
  const s = (f % 32) / 32;
  if (s < 0.4) {
    part(() => { ell(44, 29 + s * 3, 1.5, 2, "stt"); dot(43.4, 28.6 + s * 3, "W", 2); }, "q");
  } else if (s < 0.82) {
    const y = 30 + Math.pow((s - 0.4) / 0.42, 2) * 24;
    part(() => { ell(44, y, 1.4, 2.2, "stt"); seg(44, y - 1.4, 44, y - 3.4, 0.8, 0.1, "stt"); dot(43.4, y - 0.4, "W", 2); }, "q");
  } else {
    front(() => {
      const r = rd((s - 0.82) * 22) + 2;
      for (const d of [-1, 1]) { dot(44 + d * r, 53, "s"); dot(44 + d * (r - 1), 51, "t"); dot(44 + d * (r * 0.5), 50, "W", 1); }
    });
  }
  spark(9, 52, f % 16 < 8 ? 2 : 1, "t", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return crocus_bloom_hi;
},
function(){
const jacaranda_tree_hi = (() => {
const N = 64;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const ground = bake(() => {
  part(() => { ell(34, 59, 30, 4.5, P("uvwx", "stone")); });
  for (let i = 0; i < 90; i++) {
    const x = 8 + hash(i, 11) % 53 + (i % 2) * 0.5, y = 56 + hash(i, 5) % 7;
    clip(() => { dot(x, y, ["x", "w", "v", "o"][i % 4], 2); dot(x + 0.5, y + 0.5, "u", 1); });
  }
});
const trunk = bake(() => {
  part(() => {
    const bark = P(["#34201e", "#553228", "#7c4c34", "#ab6434"], "woodv");
    curve([[34, 59], [33, 48], [35, 40], [34, 34]], 4.4, 2.6, bark);
    curve(bez([34, 46], [24, 40], [14, 26], 10), 2.6, 1.1, bark);
    curve(bez([35, 42], [46, 38], [54, 26], 10), 2.6, 1.1, bark);
    curve(bez([34, 36], [28, 28], [30, 16], 8), 2, 0.9, bark);
    curve(bez([35, 36], [40, 30], [43, 18], 8), 1.8, 0.9, bark);
    seg(32, 58, 27, 61, 1.8, 0.8, bark);
    seg(36, 58, 42, 61, 1.8, 0.8, bark);
    curve(bez([32, 57], [35, 49], [32.6, 43], 6), 0.3, 0.2, "T");
  });
  line(34.6, 47, 34.2, 56, "h", 1);
});
const shade1 = P(["#3b2466", "#553090", "#6a3ea8", "#9a68dc", "#cfa6ff"], "soft");
const blobs = [[33, 13, 11, 8], [19, 17, 10, 7], [48, 16, 11, 8], [11, 26, 8, 7], [57, 26, 8, 7],
  [27, 23, 11, 7], [42, 25, 11, 7], [18, 31, 9, 5.5], [52, 32, 9, 5.5]].map(([cx, cy, rx, ry], n) => bake(() => {
  part(() => {
    ell(cx, cy, rx - 0.6, ry - 0.6, shade1);
    for (let a = 0; a < 14; a++) {
      const an = a * PI / 7 + n;
      ell(cx + cos(an) * (rx - 1), cy + sin(an) * (ry - 1), 1.9, 1.9, sin(an) < -0.2 ? "vwx" : "uvw");
    }
  }, "u");
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4 + n, r = sqrt((i + 0.5) / 46);
    const x = cx + cos(a) * r * (rx - 1.6), y = cy + sin(a) * r * (ry - 1.4);
    const hi = y < cy - ry * 0.25, lo = y > cy + ry * 0.3;
    clip(() => {
      dot(x, y + 0.9, "u", 2);
      dot(x, y, hi ? "x" : lo ? "v" : "w", 3);
      dot(x - 0.3, y - 0.3, hi ? (i % 3 ? "x" : "M") : lo ? "w" : "x", 1);
    });
  }
}));
function scene(f, t) {
  put(ground);
  put(trunk);
  blobs.forEach((b, n) => put(b, rd(sin(t * 2 + n * 1.3) * 0.7), 0));
  for (let i = 0; i < 4; i++) {
    const x = 16 + i * 12;
    part(() => {
      const ex = x + sin(t + i), ey = 39 + i % 2 * 2;
      for (let k = 0; k < 4; k++) {
        const q = k / 3;
        ell(x + (ex - x) * q + (k % 2 ? 0.8 : -0.8), 35 + (ey - 35) * q, 1.4 - q * 0.5, 1.5 - q * 0.5, "vwx");
      }
    }, "u");
  }
  front(() => {
    for (let i = 0; i < 15; i++) {
      const s = ((f / 64) + (hash(i, 9) % 100) / 100) % 1;
      const x = 7 + (i * 17) % 55 + 3 * sin(s * 9 + i), y = 30 + s * 30;
      const a = sin(s * 40 + i) * 1.2;
      ell(x, y, 1.3, 0.7, "vwx", a);
      dot(x, y - 0.3, "x", 1);
    }
  });
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return jacaranda_tree_hi;
},
function(){
const slime_mold_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const rot = bake(() => {
  part(() => {
    const bark = P(["#34201e", "#553228", "#7a4028", "#ab6434"], (i, j) => {
      const w = j + sin(i * 0.11) * 3;
      return (((w % 12) + 12) % 12 < 2 ? -0.3 : 0) + (vn(i * 0.1, j * 0.35) - 0.5) * 0.4 + (h2(i, j) > 0.96 ? -0.2 : 0);
    });
    poly([[9, 39], [56, 36], [59, 58], [9, 60]], bark, 3.5);
    ell(10, 49.5, 5, 10.5, bark);
    seg(20, 58, 14, 63, 2.4, 1.4, bark);
  });
  part(() => {
    const ring = P(["#7a4028", "#ab6434", "#d89452", "#ecd09a"], (i, j) => (sin(sqrt(i * i * 2.6 + j * j) * 0.9 + vn(i * 0.2, j * 0.2) * 2) > 0.55 ? -0.22 : 0.06));
    ell(56, 47, 7, 11, P("efg", "woodv"));
    ell(56, 47, 5.4, 9.4, ring);
    line(56, 47, 58.6, 40, "f", 1); line(56, 47, 53, 52, "f", 1);
  });
  for (const [x, y, rx, ry] of [[46, 58, 7, 3], [28, 61, 8, 2.6]]) {
    part(() => { ell(x, y, rx, ry, P("mnop", "food")); });
    for (let i = 0; i < 14; i++) dot(x - rx + 1 + hash(i, x) % (rx * 2 - 1), y - 2 + hash(i, y) % 3, i % 2 ? "p" : "o", 2);
  }
});
const veins = [
  [[10, 46], [17, 43], [24, 47], [31, 42], [39, 45], [45, 40], [52, 39]],
  [[17, 43], [21, 38], [28, 36], [35, 38], [39, 45]],
  [[24, 47], [22, 53], [28, 56], [33, 52], [31, 42]],
  [[33, 52], [41, 54], [46, 50], [39, 45]],
  [[46, 50], [50, 53], [52, 49]],
  [[22, 53], [15, 55], [13, 51], [17, 43]],
  [[28, 36], [29, 33], [36, 33]],
  [[45, 40], [46, 35], [52, 37]]
];
const gold = P(["#a5600f", "#e0961f", "#ffcb3d", "#ffe94a", "#fff09a"], "food");
const net = bake(() => {
  part(() => {
    veins.forEach((v, n) => curve(v, n < 1 ? 1.7 : 1.15, n < 1 ? 1.3 : 0.8, gold));
    for (const [x, y] of [[24, 47], [39, 45], [33, 52], [28, 36], [45, 40]]) ell(x, y, 2.6, 2.2, gold);
    ell(14, 47, 4, 5, gold);
  }, "i");
  for (let i = 0; i < 60; i++) {
    const v = veins[i % 8], k = hash(i, 1) % (v.length - 1), q = h2(i, 2);
    const x = v[k][0] + (v[k + 1][0] - v[k][0]) * q, y = v[k][1] + (v[k + 1][1] - v[k][1]) * q;
    const dx = (hash(i, 3) % 7) - 3, dy = (hash(i, 4) % 7) - 3;
    line(x, y, x + dx * 0.8, y + dy * 0.8, "X", 1);
    dot(x + dx * 0.8, y + dy * 0.8, "k", 2);
  }
});
function scene(f, t) {
  put(rot);
  const grow = 0.75 + 0.25 * sin(t);
  part(() => {
    for (let i = 0; i < 7; i++) {
      const a = 2.2 + i * 0.36, len = (7 + (i % 3) * 2) * grow;
      const x = 13 + cos(a) * len, y = 47 + sin(a) * len * 1.15;
      curve(bez([13, 47], [13 + cos(a + 0.3) * len * 0.5, 47 + sin(a + 0.3) * len * 0.6], [x, y], 4), 1.3, 0.6, gold);
      ell(x, y, 1.5, 1.5, gold);
    }
  }, "i");
  put(net);
  veins.forEach((v, n) => {
    for (let i = 0; i < v.length - 1; i++) {
      const s = ((f / 12 - i - n * 0.5) % 4 + 4) % 4;
      if (s < 1) {
        const x = v[i][0] + (v[i + 1][0] - v[i][0]) * s, y = v[i][1] + (v[i + 1][1] - v[i][1]) * s;
        ell(x, y, 1.1, 1.1, "l"); dot(x, y, "W", 2);
      }
    }
  });
  for (const [x, y, h, off] of [[22, 38, 17, 0], [31, 37, 23, 1.7], [41, 43, 20, 3.4], [50, 40, 14, 5]]) {
    const k = 0.72 + 0.28 * sin(t + off);
    const tx = x + sin(t * 2 + off), ty = y - h * k;
    part(() => { curve(bez([x, y], [x + 2, y - h * k * 0.5], [tx, ty], 6), 0.9, 0.6, "jkl"); }, "i");
    const r = 2.4 + 1.6 * k;
    part(() => { ell(tx, ty, r, r, gold); });
    for (let q = 0; q < 6; q++) dot(tx + cos(q * 2.4) * r * 0.55, ty + sin(q * 2.4) * r * 0.55, "j", 1);
    dot(tx - r * 0.4, ty - r * 0.45, "W", 3);
  }
  for (let i = 0; i < 8; i++) {
    const s = (f / 48 + i / 8) % 1;
    front(() => dot(14 + (i % 6) * 8 + 2 * sin(s * 7 + i), 24 - s * 16 + (i % 2) * 4, s < 0.5 ? "k" : "j", i % 2 ? 2 : 3));
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return slime_mold_hi;
},
function(){
const kukri_knife_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const horn = P(["#1a1220", "#2c2234", "#3d3a52", "#4a3a50", "#6c6a86"], "woodv");
const brass = P("ijkl", "metal");
const spine = [[17, 36], [19, 30], [22, 25], [28, 18], [33, 17], [39, 19], [50, 26], [59, 33], [65, 41]];
const edge = [[65, 40], [57, 45], [48, 46], [41, 43], [35, 35], [30, 32], [28, 35], [24, 43]];
const sheath = bake(() => {
  part(() => {
    curve([[34, 52], [44, 54], [53, 58], [61, 63]], 4.6, 2, P(["#1a1220", "#2c2234", "#3d3a52", "#4a3a50"], "cloth"));
  });
  part(() => {
    seg(38, 49, 36, 56, 1.6, 1.6, brass);
    seg(58, 61, 62, 64, 2.4, 1.2, brass);
  });
  curve(bez([40, 51], [49, 53], [56, 59], 8), 0.2, 0.2, "z");
  for (let k = 0; k < 8; k++) dot(41 + k * 2, 53.6 + k * 0.7 + k * k * 0.05, "R", 1);
});
const blade = bake(() => {
  part(() => {
    poly(spine.concat(edge.slice(1)), P(["#6c6a86", "#a7a8c0", "#bfc2d4"], "metal"), 0.8);
    poly(edge.concat([[22, 40], [27, 30], [32, 27], [38, 30], [44, 37], [53, 39]]), P(["#a7a8c0", "#d9dce8", "#eef0f8"], "metal"), 0);
  });
  for (let i = 0; i < spine.length - 1; i++) line(spine[i][0] + 0.8, spine[i][1] + 1, spine[i + 1][0] - 0.2, spine[i + 1][1] + 1, "z", 1);
  for (let i = 0; i < edge.length - 1; i++) line(edge[i][0] - 0.6, edge[i][1] - 0.6, edge[i + 1][0], edge[i + 1][1] - 0.6, "W", 2);
  curve([[26, 27], [33, 23], [43, 26], [53, 30]], 0.4, 0.3, "zyy");
  line(26, 28.4, 33, 24.4, "W", 1); line(33, 24.4, 43, 27.4, "W", 1); line(43, 27.4, 53, 31.4, "W", 1);
  dot(25, 39, "K", 3); dot(24, 40.4, "K", 2); dot(26.2, 39, "K", 2);
});
const grip = bake(() => {
  part(() => { seg(14, 41, 25, 47, 2.6, 2.6, brass); });
  line(15, 41, 24, 45.8, "l", 1); line(17.4, 40.8, 15.4, 44.4, "i", 1); line(23, 44, 21, 47.6, "i", 1);
  part(() => { curve([[18, 46], [12, 53], [7, 59]], 3.8, 3.4, horn); });
  part(() => { seg(4, 58, 10, 63, 3, 3, P("ijk", "metal")); });
  for (const [a, b] of [[[15, 47], [19, 51]], [[11, 52], [15, 56]]]) { line(a[0], a[1], b[0], b[1], "j", 3); line(a[0], a[1] - 0.6, b[0], b[1] - 0.6, "l", 1); }
  curve([[17, 46], [12, 51.5], [8, 57]], 0.3, 0.3, "z");
  dot(6, 59, "l", 3); dot(13, 53.6, "A", 2);
});
function scene(f, t) {
  put(sheath);
  const sw = 3.5 * sin(t * 2);
  part(() => { curve(bez([37, 55], [36 + sw * 0.3, 58], [31 + sw * 0.6, 58], 6), 0.7, 0.7, "bcd"); });
  part(() => {
    const x0 = 30 + sw * 0.6;
    poly([[x0, 59], [x0 + 3, 59], [36 + sw * 1.3, 66], [27 + sw * 1.3, 66]], P("bcd"), 0.8);
    for (let k = 0; k <= 4; k++) line(x0 + 0.4 + k * 0.55, 60, 27.8 + sw * 1.3 + k * 1.9, 65.4, k % 2 ? "d" : "a", 1);
  });
  part(() => { ell(31 + sw * 0.6, 58, 2.4, 2.2, brass); });
  put(blade);
  const s = -6 + (f % 48) * 2.2;
  const bb = blade;
  for (let j = bb.y0; j <= bb.y1; j++) {
    for (let i = bb.x0; i <= bb.x1; i++) {
      const c = bb.buf[j * S + i];
      if (!c || (c & 255) < 90) continue;
      const v = (i / Z - 4.5 - 16) * 0.75 + (40 - (j / Z - 4.5)) * 0.45 - s;
      if (v >= -2 && v < 5) set(i, j, v >= 0 && v < 3 ? WHITE : mix(c, col("t"), 0.7));
    }
  }
  if (s > 36 && s < 56) spark(63, 39, s < 42 || s > 50 ? 2 : 4, "t", "W");
  put(grip);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return kukri_knife_hi;
},
function(){
const horo_cape_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const silk = P(["#4a0e1c", "#6e1423", "#a8202c", "#dc3a36", "#ff7058"], "cloth");
const pole = bake(() => {
  part(() => {
    seg(34, 46, 34, 62, 2, 2, P("iJL", "woodv"));
    for (const y of [52, 57, 61]) rect(31.8, y, 4.6, 1.1, "f", 0.3);
  });
});
const balloon = bake(() => {
  const cx = 34, cy = 28, rx = 21, ry = 20;
  part(() => { ell(cx, cy, rx, ry, silk); });
  for (const k of [-0.74, -0.4, 0.4, 0.74]) {
    for (let q = -ry + 0.6; q < ry - 0.4; q += 0.4) {
      const w = sqrt(1 - (q / ry) * (q / ry));
      dot(cx + k * rx * w, cy + q, "a", 2);
      dot(cx + k * rx * w - 0.9, cy + q, k < 0 ? "d" : "c", 1);
    }
  }
  for (const k of [-0.5, 0.55]) {
    for (let q = -rx + 2; q <= rx - 2; q += 0.4) {
      const y = cy + k * ry + (1 - (q / rx) * (q / rx)) * 4 - 2;
      dot(cx + q, y, "a", 2); dot(cx + q, y + 0.8, q < 4 ? "c" : "b", 1);
    }
  }
  part(() => { ell(cx, cy, 9, 9, P(["#c9a46e", "#d9dce8", "#fff2cc", "#ffffff"], "cloth")); }, "i");
  for (let a = 0; a < TAU; a += 0.16) dot(cx + cos(a) * 7.8, cy + sin(a) * 7.8, "J", 1);
  part(() => { for (const d of [-4, 2]) rect(cx - 6, cy + d, 13, 3, P("KQR", "soft"), 0.8); }, "W");
});
const cap = bake(() => {
  part(() => {
    ell(34, 8, 4, 2.5, P("ijkl", "metal"));
    seg(34, 7, 34, 5, 1.2, 1.2, "ijk");
    ell(34, 4.6, 1.5, 1.5, "jkl");
  });
});
const rimBase = bake(() => {
  part(() => {
    poly([[22, 44], [46, 44], [40, 50], [28, 50]], P(["#2c2234", "#4a3a50", "#6c6a86"], "cloth"), 1.4);
    rect(23, 44, 22, 2, P("jkl", "metal"), 0.6);
  });
  for (let x = 26; x < 43; x += 4) line(x, 46.6, x + 1, 49, "y", 1);
});
function scene(f, t) {
  const s = f / 48;
  const puff = s < 0.12 ? s / 0.12 : s < 0.2 ? 1 + 0.18 * sin((s - 0.12) / 0.08 * PI) : max(0, 1 - (s - 0.2) / 0.8);
  const rx = 21 + puff * 5, ry = 20 + puff * 3.5, cx = 34, cy = 28;
  put(pole);
  part(() => {
    for (const d of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const q = k * 2 / 3;
        pts.push([34 + d * (4 + q * 2.7), 49 + q * 1.1 + sin(q * 0.8 - t * 3 + d) * (0.4 + q * 0.28) - puff * q * 0.3]);
      }
      curve(pts, 1.4, 0.9, "jkl");
      const e = pts[12];
      seg(e[0], e[1], e[0] + d * 1.6, e[1] + 1.6, 0.9, 0.4, "Lk");
    }
  });
  spin(balloon, 0, cx, cy, 0, 0, rx / 21, ry / 20);
  put(cap, 0, -(ry - 20));
  put(rimBase, 0, ry - 20);
  part(() => {
    ell(34, 49, 4, 3, P("ijkl", "metal"));
    for (const [x0, x1, y1, o] of [[31, 28, 58, 0], [37, 40, 57, 1]]) {
      const ex = x1 + sin(t * 3 + o);
      seg(x0, 51, ex, y1, 0.9, 0.7, "bcd");
      seg(ex, y1, ex, y1 + 3, 1.2, 1.8, "bcd");
      dot(ex, y1 - 0.2, "k", 3);
    }
  });
  if (s > 0.1 && s < 0.34) {
    const o = rd((s - 0.1) * 20);
    front(() => {
      for (const d of [-1, 1]) {
        const x = cx + d * (rx + 2 + o * 0.6);
        line(x, 18, x + d * 2, 22, "A"); line(x, 30, x + d * 2.5, 30, "z"); line(x, 41, x + d * 2, 38, "A");
        line(x - d, 24, x + d * 0.6, 26, "B", 1); line(x - d, 36, x + d * 0.6, 35, "B", 1);
      }
    });
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return horo_cape_hi;
},
function(){
const plumb_bob_hi = (() => {
const N = 64;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const bar = bake(() => {
  part(() => {
    rect(17, 3, 35, 6, P(["#7a4028", "#ab6434", "#d89452"], "wood"), 1.4);
    line(18, 3.4, 50, 3.4, "h", 1);
    for (let x = 20; x < 50; x += 7) rect(x, 6, 4, 1, "V", 0);
    for (const x of [20, 49]) { ell(x, 5.6, 1, 1, "yzAB"); line(x - 0.6, 5.6, x + 0.6, 5.6, "y", 1); }
  });
  part(() => { ell(34, 7, 2.6, 2.6, P("yzAB", "metal")); dot(33.2, 6.2, "W", 2); });
});
const gold = P(["#a5600f", "#e0961f", "#ffcb3d", "#fff09a"], "metal");
const bob = bake(() => {
  part(() => { seg(34, 31, 34, 35, 3, 3, P("ijkl", "metal")); line(31, 32.4, 37, 32.4, "i", 1); line(31, 34, 37, 34, "l", 1); });
  const at = list => list.map(([x, y]) => [34 + x, 7 + y]);
  part(() => {
    poly(at([[-5, 27], [5, 27], [10, 31], [10, 35], [1.4, 53], [0, 55], [-1.4, 53], [-10, 35], [-10, 31]]), P(["#a5600f", "#e0961f", "#ffcb3d"], "metal"), 1.2);
    poly(at([[-9, 31], [-2, 29], [-3, 36], [-0.5, 52], [-9, 35]]), gold, 0.6);
    poly(at([[-6.4, 31.4], [-3.4, 30], [-4.4, 36], [-2.4, 46], [-6.6, 37]]), P("klW", "soft"), 0.4);
    poly(at([[4.6, 29], [10, 32], [10, 35], [1, 53], [3.6, 36]]), P("fij", "metal"), 0.6);
  });
  for (const [y, w, c] of [[31, 9.4, "i"], [32.2, 9.8, "l"], [33.6, 9.6, "i"], [36, 9, "i"], [37, 8.4, "l"]]) {
    line(34 - w, 7 + y, 34, 8 + y, c, 1); line(34, 8 + y, 34 + w, 7 + y, c, 1);
  }
  for (let q = 0; q < 5; q++) line(29 + q * 0.9, 44 + q * 2.6, 32.4 + q * 0.2, 45 + q * 2.6, "l", 1);
  dot(29, 40, "W", 3); dot(29, 41, "W", 2);
  part(() => { seg(34, 59, 34, 63, 1.8, 0.5, P("yABW", "metal")); });
});
function scene(f, t) {
  let th;
  if (f < 40) th = 0.4 * cos(f * PI / 8) * Math.pow(1 - f / 40, 1.4);
  else if (f < 48) th = 0;
  else th = 0.4 * (0.5 - 0.5 * cos((f - 48) / 16 * PI));
  const Q = (x, y) => [34 + x * cos(th) + y * sin(th), 7 - x * sin(th) + y * cos(th)];
  put(bar);
  const a = Q(0, 2), b = Q(0, 24);
  line(a[0], a[1], b[0], b[1], "e", 2);
  line(a[0] + 0.6, a[1], b[0] + 0.6, b[1], "h", 1);
  spin(bob, -th, 34, 7);
  if (f >= 40 && f < 48) {
    spark(29, 40, [2, 4, 5, 6, 5, 4, 3, 2][f - 40], "Y", "l");
    front(() => {
      line(34, 62.6, 34, 63.6, "k", 2);
      dot(30, 62, "k"); dot(38, 62, "k"); dot(27, 61, "l"); dot(41, 61, "l");
    });
  }
  if (f < 24) {
    const d = sin(f * PI / 8);
    if (abs(d) > 0.6) {
      const x = d > 0 ? 1 : -1;
      front(() => {
        for (let k = 0; k < 3; k++) {
          const q = Q(x * 15, 32 + k * 5);
          line(q[0], q[1], q[0] + x * 3, q[1] - 1, "A", 1);
          line(q[0] - x, q[1] + 1, q[0] + x, q[1] + 0.4, "B", 1);
        }
      });
    }
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return plumb_bob_hi;
},
function(){
const crampons_hi = (() => {
const N = 40;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const ice = bake(() => {
  part(() => {
    const glacier = P(["#2f64b4", "#4fa4e4", "#a6dcff", "#d8f2ff"], (i, j) => (vn(i * 0.13, j * 0.3) - 0.5) * 0.45 + (sin((i + j * 2.4) * 0.16) > 0.88 ? 0.2 : 0));
    poly([[5, 55], [14, 52], [30, 54], [48, 52], [63, 55], [64, 64], [4, 64]], glacier, 2.4);
    poly([[5, 55], [14, 52], [30, 54], [48, 52], [63, 55], [62, 56], [48, 54.6], [30, 56], [14, 54.4], [6, 56]], P("tBW", "soft"), 0);
  });
  line(10, 60, 16, 57, "W", 2); line(40, 62, 47, 57, "W", 2); line(24, 62, 27, 58, "t", 1);
  line(52, 58, 55, 61, "r", 1); line(55, 61, 54, 63, "r", 1); line(19, 58, 22, 61, "r", 1);
});
const boot = bake(() => {
  const leather = P(["#34201e", "#553228", "#7a4028", "#ab6434"], "stone");
  part(() => {
    poly([[12, 9], [31, 8], [32, 21], [38, 28], [52, 32], [58, 36], [59, 43], [12, 43], [10, 34], [13, 24]], leather, 4);
  });
  part(() => {
    poly([[11, 6], [32, 5], [32, 11], [11, 12]], P("QRz", "cloth"), 1.6);
    for (let x = 14; x < 30; x += 2) line(x, 6.6, x, 10.4, "Q", 1);
  });
  curve([[15, 14], [14, 22], [13, 30], [15, 38]], 0.3, 0.3, "h");
  for (let q = 14; q < 40; q += 2) dot(17, q, "L", 1);
  part(() => { poly([[46, 33], [57, 36], [59, 42], [48, 42], [44, 38]], P(["#34201e", "#553228", "#7c4c34"], "soft"), 2); });
  line(48, 35, 55, 37, "g", 1);
  for (let x = 14; x < 57; x += 2) dot(x, 40.4, "h", 1);
  for (let k = 0; k < 4; k++) {
    const x = 29 + k * 4, y = 17 + k * 4;
    line(x - 4, y, x + 1, y + 2, "L", 2); line(x - 4, y + 0.8, x + 1, y + 2.8, "J", 1);
    ell(x - 4, y, 0.8, 0.8, "zABW"); ell(x + 1, y + 2, 0.8, 0.8, "zABW");
  }
  part(() => {
    rect(10, 42, 50, 4, P("Qyz", "stone"), 1);
    for (let x = 12; x < 58; x += 4) rect(x, 45, 2, 1.2, "Q", 0);
  });
  const red = P(["#a8202c", "#dc3a36", "#ff7058"], "cloth");
  part(() => {
    poly([[11, 14], [33, 18], [33, 23], [11, 19]], red, 1.2);
    poly([[37, 28], [44, 30], [40, 43], [33, 43]], red, 1.2);
    seg(13, 33, 34, 41, 1.6, 1.6, red);
    line(12, 16.4, 32, 20.4, "a", 1); line(40.6, 30, 36.4, 42, "a", 1); line(14, 33.4, 32, 40, "d", 1);
  });
  part(() => {
    rect(22, 15, 6, 5, P("zABW", "metal"), 1.2); rect(23, 16, 4, 3, "y", 0); line(22.6, 17.4, 26.6, 17.4, "B", 2);
  });
});
const steel = P(["#6c6a86", "#a7a8c0", "#d9dce8"], "metal");
const claws = bake(() => {
  part(() => {
    for (const x of [13, 22, 31, 40, 48]) {
      poly([[x - 3, 49], [x + 4, 49], [x + 1, 58], [x - 1, 55]], steel, 1.2);
      line(x - 2, 50, x + 0.4, 56.4, "W", 1); line(x + 2.6, 50, x + 1, 56, "z", 1);
    }
    poly([[54, 46], [64, 49], [65, 52], [57, 50], [54, 50]], P("ABW", "metal"), 1);
    poly([[50, 49], [58, 50], [61, 56], [53, 52]], steel, 1);
    rect(10, 46, 47, 4, steel, 1.2);
    line(10, 46, 56, 46, "W", 1); line(10, 49, 56, 49, "z", 1);
    seg(11, 47, 9, 38, 1.4, 1.4, P("zAB", "metal"));
    seg(55, 47, 60, 40, 1.4, 1.4, P("zAB", "metal"));
  });
  for (let x = 15; x < 52; x += 9) { ell(x, 47.4, 0.9, 0.9, "yzA"); dot(x - 0.3, 47, "W", 1); }
});
const bite = bake(() => {
  part(() => {
    for (const x of [13, 22, 31, 40, 48]) poly([[x - 4, 55], [x + 5, 55], [x + 3, 58], [x - 2, 58]], P("stB", "soft"), 1);
  }, "s");
  for (const x of [13, 22, 31, 40, 48]) { dot(x - 4, 55, "W"); dot(x + 4, 55, "W"); dot(x - 2, 58, "r", 1); line(x + 4, 56, x + 6, 57.4, "r", 1); }
});
const lifts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 2, -1, -1, 0, 0];
function scene(f, t) {
  const L = lifts[f];
  put(ice);
  put(boot, 0, -L);
  put(claws, 0, -L);
  if (L <= 0) put(bite);
  const s = (f - 36 + 40) % 40;
  if (s < 12) {
    const chips = [[8, 55, -0.2, -2.2], [16, 56, -0.7, -1.6], [56, 55, 0.5, -2.2], [50, 56, 0.9, -1.5], [27, 56, -0.4, -1.1], [44, 56, 0.4, -1.2], [60, 55, 0.3, -1.4]];
    for (const [x0, y0, vx, vy] of chips) {
      const x = clamp(x0 + vx * s * 0.6, 5, 62), y = y0 + vy * s + 0.19 * s * s;
      front(() => {
        const q = s < 6 ? 1.5 : 1;
        poly([[x - q, y], [x, y - q], [x + q * 1.2, y + 0.3], [x - 0.2, y + q]], P("stBW"), 0.8);
        dot(x - 0.3, y - 0.3, "W", 1); dot(x - vx * 1.6, y - vy * 0.7, "t", 1);
      });
    }
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return crampons_hi;
},
function(){
const shoe_shiner_hi = (() => {
const N = 32;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const denim = P(["#1a2450", "#23386e", "#2f64b4", "#4fa4e4"], "cloth");
const shirt = P(["#c9a46e", "#ecd09a", "#fff2cc"], "cloth");
const skin = P(["#9a5540", "#d58a62", "#f6b88a", "#ffdcb8"], "soft");
const vest = P(["#34201e", "#553228", "#7c4c34"], "cloth");
const wood = P(["#7a4028", "#ab6434", "#d89452"], "wood");
const legs = bake(() => {
  part(() => {
    seg(20, 39, 11, 47, 5.5, 5, denim); seg(48, 39, 56, 47, 5.5, 5, denim);
    seg(11, 47, 16, 58, 4.4, 3.6, denim); seg(56, 47, 52, 58, 4.4, 3.6, denim);
    line(10, 45, 15, 56, "q", 1); line(58, 45, 53, 56, "q", 1);
  });
});
const upper = bake(() => {
  part(() => {
    poly([[22, 25], [46, 25], [50, 44], [18, 44]], shirt, 2);
    poly([[22, 25], [29, 25], [31, 44], [18, 44]], vest, 1.4);
    poly([[39, 25], [46, 25], [50, 44], [37, 44]], vest, 1.4);
    for (const y of [31, 35, 39]) { ell(34, y, 0.6, 0.6, "Jg"); dot(30, y, "j", 2); }
  });
  line(23, 27, 20, 42, "g", 1); line(45, 27, 48, 42, "U", 1);
  part(() => { seg(34, 22, 34, 26, 3, 3, skin); ell(34, 17, 9, 9, skin); });
  part(() => { ell(25, 19, 2, 2.4, skin); ell(43, 19, 2, 2.4, skin); });
  for (const x of [30.6, 37.4]) {
    ell(x, 18.6, 1.1, 1.3, "K"); dot(x - 0.4, 18, "W", 1);
    line(x - 2, 16.2, x + 1.6, 16, "U", 2);
  }
  for (const x of [28, 40]) { dot(x, 21.4, "D", 3); dot(x + 0.8, 21.6, "H", 2); }
  part(() => { ell(34, 20.2, 1.4, 1.3, skin); }, "F");
  part(() => {
    curve([[34, 22], [31.6, 22.8], [29.6, 21.8]], 1.3, 0.6, "zAB");
    curve([[34, 22], [36.4, 22.8], [38.4, 21.8]], 1.3, 0.6, "zAB");
  }, "F");
  line(32.8, 24.4, 35.2, 24.4, "a", 2);
  const tweed = P(["#34201e", "#4a2420", "#7a4028", "#ab6434"], (i, j) => (((i >> 1) + (j >> 1)) % 2 ? 0.08 : -0.08) + (h2(i, j) > 0.9 ? 0.2 : 0));
  part(() => {
    ell(33, 10, 12, 6, tweed);
    rect(22, 11, 23, 3, P("eUV", "cloth"), 0.8);
    poly([[34, 12], [49, 13], [48, 15], [36, 15]], P("UVg", "cloth"), 0.9);
  });
  line(25, 12.4, 43, 12.4, "e", 1);
  ell(33.6, 4.8, 1.4, 0.9, "Vgh");
  curve([[27, 7.4], [30, 5.8], [33, 5.4]], 0.2, 0.2, "h");
});
const stand = bake(() => {
  part(() => {
    poly([[14, 51], [54, 51], [52, 65], [16, 65]], wood, 1.8);
    for (const y of [55.4, 60.4]) { line(15.4, y, 52.6, y, "f", 2); line(15.4, y + 0.8, 52.6, y + 0.8, "h", 1); }
    rect(12, 49, 45, 3, P("ghL", "wood"), 0.8);
    line(12, 49, 56, 49, "L", 1);
  });
  part(() => { rect(30, 55, 9, 7, P("ijk", "metal"), 1.4); rect(32, 57, 5, 3, P("jkl", "metal"), 0.8); }, "f");
  for (const [x, y] of [[17, 54], [51, 54], [18, 63], [50, 63]]) { ell(x, y, 0.8, 0.8, "yzA"); }
});
const shoe = bake(() => {
  const polish = P(["#1a1220", "#2c2234", "#4a3a50", "#6c6a86"], "soft");
  part(() => {
    poly([[21, 48], [20, 33], [22, 29], [30, 29], [33, 37], [40, 39], [48, 40], [54, 43], [55, 48]], polish, 3);
    ell(27, 42, 5, 4, polish); ell(47, 44, 7, 4, polish);
  });
  ell(26, 30, 4, 1.8, "e");
  curve([[22.6, 33], [22.4, 39], [23, 44]], 0.3, 0.3, "z");
  curve([[30, 37], [36, 40.4], [42, 41.4]], 0.3, 0.3, "A");
  for (let k = 0; k < 4; k++) { line(30 + k * 2.2, 33.6 + k * 1.6, 33 + k * 2.2, 33 + k * 1.6, "A", 1); }
  line(42, 41.6, 51, 43.2, "A", 1); dot(47, 41.6, "W", 3); dot(48.4, 41.6, "W", 2); dot(45.6, 43, "B", 2); dot(50, 43.4, "A", 2);
  part(() => { rect(20, 47, 36, 2, P("fgJ", "wood"), 0.5); line(20, 47, 55, 47, "J", 1); });
});
const tins = bake(() => {
  part(() => {
    rect(56, 58, 8, 7, P("zAB", "metal"), 1.6); rect(56, 58, 8, 2, "B", 0.6); rect(56, 61, 8, 2, P("bcd"), 0.4);
  });
  part(() => {
    rect(3, 60, 11, 3, wood, 0.8); rect(3, 63, 11, 3, P("QRz"), 0.4);
    for (let x = 3.6; x < 13.6; x += 1) line(x, 63, x, 65.4, x % 2 < 1 ? "z" : "Q", 1);
  });
});
function scene(f, t) {
  const sw = 5 * sin(t * 2);
  const bob = sin(t * 2) > 0.3 ? 1 : 0;
  put(legs);
  put(upper, 0, bob);
  put(stand);
  put(shoe);
  part(() => {
    curve([[14 + sw, 43], [29 + sw, 46], [42 + sw, 45], [55 + sw, 43]], 1.6, 1.6, P("bcd", "cloth"));
    line(16 + sw, 43, 29 + sw, 45.4, "d", 1); line(29 + sw, 45.4, 53 + sw, 43, "d", 1);
  });
  part(() => {
    seg(23, 29 + bob, 11, 36, 3.6, 3, shirt); seg(11, 36, 13 + sw, 43, 3, 2.4, shirt);
    seg(45, 29 + bob, 58, 36, 3.6, 3, shirt); seg(58, 36, 56 + sw, 43, 3, 2.4, shirt);
  });
  part(() => {
    ell(14 + sw, 43, 3.4, 3, skin); ell(55 + sw, 43, 3.4, 3, skin);
    for (let q = 0; q < 3; q++) { line(12.6 + sw + q * 1.3, 44, 12.8 + sw + q * 1.3, 45.6, "F", 1); line(53.6 + sw + q * 1.3, 44, 53.8 + sw + q * 1.3, 45.6, "F", 1); }
  });
  put(tins);
  const s = f % 16;
  if (s < 10) spark(47, 41, s < 2 || s > 7 ? 2 : s < 4 || s > 5 ? 3 : 4, "l", "W");
  else spark(25, 39, s < 12 || s > 13 ? 1 : 2, "l", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return shoe_shiner_hi;
},
function(){
const tightrope_walker_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const skin = P(["#9a5540", "#d58a62", "#f6b88a", "#ffdcb8"], "soft");
const red = P(["#a8202c", "#dc3a36", "#ff7058"], "cloth");
const tights = P(["#a7a8c0", "#d9dce8", "#ffffff"], "soft");
const rig = bake(() => {
  part(() => {
    for (const x of [3, 61]) {
      rect(x, 52, 4, 12, P("fUV", "woodv"), 1.2);
      line(x + 0.2, 52, x + 0.2, 63, "h", 1);
      rect(x - 1, 51, 6, 2, P("jkl", "metal"), 0.6);
      for (const y of [56, 60]) rect(x - 0.4, y, 4.8, 1.2, "j", 0.3);
    }
  });
  const sag = x => 56 + 1.5 * (1 - abs(x - 34) / 28);
  for (let x = 7; x < 61; x += 0.5) {
    dot(x, sag(x), x % 3 < 1.5 ? "h" : "J", 2);
    dot(x, sag(x) + 0.9, "f", 2);
    if (x % 3 === 1) dot(x, sag(x) + 0.3, "L", 1);
  }
});
const chest = bake(() => {
  const stripe = [P(["#d9dce8", "#ffffff"], "cloth"), P(["#a8202c", "#dc3a36", "#ff7058"], "cloth")];
  part(() => {
    poly([[27, 24], [41, 24], [39, 37], [40, 42], [28, 42], [29, 37]], x => stripe[((floor((x - 34 + 1.5) / 3) % 2) + 2) % 2 ? 0 : 1], 1.8);
    for (const x of [32, 36]) line(x, 26, x - (x - 34) * 0.2, 38, "j", 1);
  });
  part(() => { seg(29, 39, 39, 39, 1.4, 1.4, P("ijk", "metal")); ell(34, 39, 1.4, 1.4, "jkl"); });
});
const head = bake(() => {
  part(() => { ell(34, 17, 7, 7, skin); });
  part(() => {
    const hair = P(["#34201e", "#553228", "#7c4c34", "#ab6434"], "fur");
    ell(34, 13, 7.5, 4, hair); ell(28, 15, 2, 3, hair); ell(40, 15, 2, 3, hair); ell(41, 12, 3, 3, hair);
    curve([[29, 13], [33, 10.4], [38, 11.4]], 0.2, 0.2, "g");
  });
  part(() => {
    ell(32, 9, 4, 2.6, red, -0.25); ell(31, 6, 1.6, 1.6, "kl"); line(29, 10.4, 35, 9, "k", 1);
  });
  for (const x of [31.6, 36.4]) { ell(x, 18.4, 0.8, 1.1, "K"); dot(x - 0.3, 18, "W", 1); line(x - 1.2, 16.4, x + 1.2, 16.2, "U", 1); }
  for (const x of [29.4, 38.8]) { dot(x, 21, "D", 3); dot(x + 0.6, 21.2, "H", 1); }
  line(33.4, 22, 35.2, 22, "b", 2); dot(34.4, 20, "G", 1);
});
function scene(f, t) {
  const th = 0.15 * sin(t) + 0.05 * sin(3 * t);
  const ox = 34, oy = 55;
  const Q = (x, y) => [ox + (x - ox) * cos(th) - (y - oy) * sin(th), oy + (x - ox) * sin(th) + (y - oy) * cos(th)];
  const limb = (a, b, r0, r1, c) => { const p = Q(a[0], a[1]), q = Q(b[0], b[1]); seg(p[0], p[1], q[0], q[1], r0, r1, c); };
  put(rig);
  const step = sin(t * 2);
  const la = max(0, step) * 4, lb = max(0, -step) * 4;
  part(() => {
    const knee = [38 + lb * 0.7, 47 - lb];
    limb([36, 40], knee, 2.8, 2.4, red);
    limb(knee, [36 + lb * 0.3, 55 - lb * 1.4], 2.2, 1.8, tights);
    limb([36 + lb * 0.3, 55 - lb * 1.4], [39 + lb * 0.3, 55 - lb * 1.4], 1.6, 1.4, "ab");
  });
  part(() => {
    const knee = [30 - la * 0.7, 47 - la];
    limb([32, 40], knee, 2.8, 2.4, red);
    limb(knee, [33 - la * 0.3, 55 - la * 1.4], 2.2, 1.8, tights);
    limb([33 - la * 0.3, 55 - la * 1.4], [29 - la * 0.3, 55 - la * 1.4], 1.6, 1.4, "bc");
  });
  spin(chest, th, ox, oy);
  spin(head, th, ox, oy);
  const tilt = -th * 1.1;
  const pc = Q(34, 32);
  const E = k => [pc[0] + k * cos(tilt), pc[1] + k * sin(tilt) + k * k * 0.0035];
  part(() => {
    const pts = [];
    for (let k = -29; k <= 29; k += 58 / 10) pts.push(E(k));
    curve(pts, 1.2, 1.2, "gJL");
  });
  for (const d of [-1, 1]) {
    part(() => {
      for (let k = 24; k <= 29; k += 0.8) { const q = E(k * d); ell(q[0], q[1], 1.8, 1.8, floor(k / 1.6) % 2 ? "c" : "W"); }
    });
  }
  part(() => {
    const s1 = Q(29, 26), h1 = E(-13), s2 = Q(39, 26), h2a = E(13);
    const e3 = [(s1[0] + h1[0]) / 2 - 1, (s1[1] + h1[1]) / 2 + 3], e4 = [(s2[0] + h2a[0]) / 2 + 1, (s2[1] + h2a[1]) / 2 + 3];
    curve([s1, e3, h1], 2.6, 1.8, red);
    curve([s2, e4, h2a], 2.6, 1.8, red);
  });
  part(() => {
    for (const k of [-13, 13]) { const q = E(k); ell(q[0], q[1], 2.4, 2.4, skin); line(q[0] - 1.4, q[1], q[0] + 1.4, q[1], "F", 1); }
  });
  if (abs(th) > 0.1) {
    const d = th > 0 ? 1 : -1;
    front(() => {
      const q = Q(34 + d * 13, 14);
      line(q[0], q[1], q[0] + d * 3, q[1] - 2, "s");
      line(q[0] + d, q[1] + 4, q[0] + d * 4, q[1] + 3, "s");
      line(q[0] + d * 0.6, q[1] + 2, q[0] + d * 2.4, q[1] + 1.2, "t", 1);
    });
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return tightrope_walker_hi;
},
function(){
const awa_dancer_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const skin = P(["#9a5540", "#d58a62", "#f6b88a", "#ffdcb8"], "soft");
const pink = P(["#b8446c", "#f07a9c", "#ffc0cc"], "cloth");
const straw = P(["#a5600f", "#c9a46e", "#ecd09a", "#fff2cc"], (i, j) => (((i + j) % 5 + 5) % 5 === 0 ? -0.26 : 0) + (((i - j) % 5 + 5) % 5 === 0 ? 0.14 : 0));
const hat = bake(() => {
  part(() => {
    poly([[20, 24], [22, 17], [27, 11], [34, 8], [41, 11], [46, 17], [48, 24], [42, 21], [34, 19], [26, 21]], straw, 2.6);
    line(34, 9, 34, 18, "i", 1);
    for (const x of [27, 41]) curve([[34, 8.6], [x, 14], [x - (34 - x) * 0.5, 21]], 0.2, 0.2, "J");
  });
  curve([[21, 23], [27, 20], [34, 18.4]], 0.4, 0.4, "M");
  curve([[34, 18.4], [41, 20], [47, 23]], 0.4, 0.4, "h");
});
function geta(x, lift, dir) {
  const y = 58 - lift;
  part(() => {
    seg(x, 50, x, y, 2.4, 2, skin);
    poly([[x - 2, y - 2], [x + 3, y - 2], [x + 3 + (dir > 0 ? 2 : 0), y + 2], [x - 2 - (dir < 0 ? 2 : 0), y + 2]], P("ABW", "cloth"), 1);
  });
  part(() => {
    const tip = lift > 0 ? 2 : 0;
    const wd = P(["#7a4028", "#ab6434", "#d89452"], "wood");
    poly([[x - 5, y + 2 - (dir > 0 ? tip : 0)], [x + 6, y + 2 - (dir < 0 ? tip : 0)], [x + 6, y + 4 - (dir < 0 ? tip : 0)], [x - 5, y + 4 - (dir > 0 ? tip : 0)]], wd, 0.8);
    rect(x - 2, y + 4, 2, 2, "f"); rect(x + 2, y + 4, 2, 2, "f");
  });
  line(x, y - 1, x + dir * 2, y + 1, "c", 2); line(x, y - 1, x - dir * 0.8, y + 1.2, "b", 1);
}
function blossom(x, y) {
  for (let q = 0; q < 5; q++) ell(x + cos(q * TAU / 5 - PI / 2) * 1.1, y + sin(q * TAU / 5 - PI / 2) * 1.1, 0.5, 0.5, P(["#ffc0cc", "#ffffff"]));
  dot(x, y, "k", 2);
}
function scene(f, t) {
  const bob = sin(t * 4) > 0 ? -1 : 0, up = sin(t * 4) > 0;
  const sw = 3 * sin(t * 2);
  const liftA = max(0, sin(t * 2)) * 3, liftB = max(0, -sin(t * 2)) * 3;
  geta(28, liftA, -1);
  geta(40, liftB, 1);
  part(() => {
    poly([[26, 26 + bob], [43, 26 + bob], [45, 40], [48, 54 - liftB], [35, 55], [20, 54 - liftA], [23, 40]], pink, 3);
  });
  for (const [x, y] of [[26, 48], [34.4, 50], [42, 46.5], [30, 43.5], [39.5, 43]]) blossom(x, y);
  curve([[34, 38], [35, 46], [37, 54]], 0.3, 0.3, "C");
  line(28, 42, 24.6, 50 - liftA, "C", 1); line(41, 42, 44, 50 - liftB, "C", 1);
  line(22, 52 - liftA, 33, 54, "c", 2); line(36, 54, 46, 52 - liftB, "c", 2);
  part(() => {
    rect(24, 34 + bob, 21, 7, P(["#1a1220", "#2c2234", "#4a3a50"], "cloth"), 1.2);
    rect(24, 37 + bob, 21, 2, P("jkl", "cloth"), 0.5);
    for (let x = 26; x < 44; x += 3) dot(x, 35.4 + bob, "R", 2);
  });
  line(30, 27 + bob, 34, 33 + bob, "W", 2); line(39, 27 + bob, 34, 33 + bob, "W", 2);
  line(31.2, 27 + bob, 35, 32 + bob, "C", 1);
  for (const d of [-1, 1]) {
    const sx = 34 + d * 8, sy = 28 + bob;
    const ex = 34 + d * 18 + sw * 0.4, ey = 22 + bob + d * sw * 0.5;
    const hx = 34 + d * 19 + sw, hy = 8 + bob + d * sw * 0.8;
    part(() => {
      poly([[sx, sy - 2], [ex, ey - 2], [ex + d * 2, ey + 3], [ex - d - sw * 0.3, ey + 14], [sx + d * 3, sy + 9], [sx, sy + 4]], pink, 2);
      seg(sx, sy, ex, ey, 3, 3, pink);
    });
    line(ex + d, ey + 4, ex - d - sw * 0.3, ey + 13, "c", 2);
    line(ex - d * 2, ey + 5, sx + d * 3.4, sy + 7, "C", 1);
    blossom(ex - d * 2.4, ey + 7);
    part(() => {
      seg(ex, ey - 1, hx, hy + 2, 2.4, 1.7, skin);
      ell(hx, hy, 2.4, 3.2, skin);
      seg(hx - d, hy - 2, hx - d * 3, hy - 4, 1, 0.7, skin);
      line(hx + d * 0.4, hy - 3, hx + d * 0.2, hy - 0.6, "G", 1);
    });
  }
  part(() => { ell(34, 23 + bob, 6.5, 6, skin); });
  ell(34.2, 25.8 + bob, 1.3, 0.7, "c"); dot(34, 25.6 + bob, "d", 1);
  dot(30, 24.4 + bob, "D", 3); dot(38, 24.4 + bob, "D", 3);
  part(() => {
    const hair = P(["#34201e", "#553228", "#7c4c34"], "fur");
    ell(27, 20 + bob, 2.6, 5, hair); ell(41, 20 + bob, 2.6, 5, hair);
  });
  put(hat, 0, bob);
  line(27, 22 + bob, 30, 28.6 + bob, "c", 2);
  line(41, 22 + bob, 38, 28.6 + bob, "c", 2);
  if (up) {
    front(() => {
      const x = f % 24 < 12 ? 10 : 58;
      line(x + 0.4, 44.6, x + 0.4, 47.6, "u", 2);
      curve([[x + 0.4, 44.6], [x + 2.4, 45.2], [x + 2.6, 47]], 0.3, 0.2, "v");
      ell(x - 0.7, 47.8, 1.3, 1, "uvw");
    });
  }
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return awa_dancer_hi;
}
]);
