window.pixelBatch("5091-hi",[
function(){
const cheesemaker_hi = (() => {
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

const skin = P(["#9a5540", "#d58a62", "#f6b88a", "#ffdcb8"], "soft");
const blue = P(["#23386e", "#2f64b4", "#4fa4e4", "#a6dcff"], "cloth");
const white = P(["#8f92b4", "#d9dce8", "#ffffff"], "cloth");
const cheese = P(["#a5600f", "#e0961f", "#ffcb3d", "#ffe47a"], "food");
const rind = P(["#7a4a10", "#a5600f", "#e0961f", "#ffcb3d"], "stone");
const torso = bake(() => {
  part(() => {
    poly([[17, 27], [42, 27], [47, 50], [12, 50]], blue, 3);
    poly([[22, 30], [37, 30], [42, 50], [17, 50]], white, 1.6);
    for (const x of [26, 33]) curve([[x, 34], [x - 1, 42], [x - 2, 49]], 0.2, 0.2, "A");
  });
  line(22, 30, 25, 26, "A", 2); line(37, 30, 34, 26, "A", 2);
  part(() => { seg(29, 23, 29, 27, 3.4, 3.4, skin); ell(29, 18, 9, 9, skin); });
  part(() => { ell(20.5, 20, 2, 2.4, skin); ell(37.5, 20, 2, 2.4, skin); });
  for (const x of [25.6, 32.6]) { ell(x, 18.6, 0.8, 1.1, "K"); dot(x - 0.3, 18.2, "W", 1); }
  line(23.6, 16.4, 27, 15.8, "V", 2); line(31, 15.8, 34.4, 16.4, "V", 2);
  for (const x of [23.6, 34.6]) { dot(x, 22.2, "D", 3); dot(x + 0.8, 22.4, "H", 2); }
  part(() => {
    const beard = P(["#34201e", "#553228", "#7c4c34", "#ab6434"], "fur");
    curve([[29, 22], [26, 23.4], [23.6, 24]], 1.9, 0.6, beard);
    curve([[29, 22], [32, 23.4], [34.4, 24]], 1.9, 0.6, beard);
  });
  part(() => { ell(29, 21, 2, 1.6, skin); }, "F");
  part(() => {
    ell(24, 8, 6, 5, white); ell(34, 8, 6, 5, white); ell(29, 6, 7, 4.5, white);
    rect(21, 10, 17, 5, white, 1);
  });
  line(21, 12, 37, 12, "A", 1);
  for (const x of [24, 28, 32, 35]) line(x, 7, x + 0.3, 11, "A", 1);
});
const table = bake(() => {
  part(() => {
    rect(3, 50, 61, 5, P(["#ab6434", "#d89452", "#ecd09a"], "wood"), 1.2);
    line(3, 50, 63, 50, "L", 1); line(3, 54, 63, 54, "g", 2);
    const leg = P(["#4a2420", "#7a4028", "#ab6434"], "woodv");
    rect(7, 55, 5, 9, leg, 1); rect(55, 55, 5, 9, leg, 1);
    rect(12, 56, 43, 3, P("UVg", "wood"), 0.8);
  });
});
const wheel = bake(() => {
  const cx = 27, cy = 43;
  part(() => { ell(cx, cy + 3, 18, 6, rind); rect(cx - 18, cy - 2, 37, 6, rind, 1.4); });
  part(() => { ell(cx, cy - 3, 18, 6, cheese); }, "i");
  ell(cx, cy - 3, 12, 3.4, P("kkl", "food"));
  for (let a = 0; a < TAU; a += 0.09) dot(cx + cos(a) * 14.6, cy - 3 + sin(a) * 4.6, "j", 1);
  curve([[cx - 13, cy - 3.6], [cx - 9, cy - 5.6], [cx - 4, cy - 6.4]], 0.3, 0.3, "l");
  line(cx - 15, cy + 4, cx + 15, cy + 4, "i", 1);
  for (let x = -15; x < 17; x += 4) line(cx + x, cy + 1.4, cx + x + 1, cy + 6.4 - abs(x) * 0.12, "i", 1);
});
const wedge = bake(() => {
  part(() => {
    poly([[47, 43], [62, 40], [62, 50], [47, 50]], cheese, 1.4);
    poly([[47, 43], [55, 36], [62, 40]], P(["#ffcb3d", "#fff09a", "#fff2cc"], "food"), 1);
    line(47, 43, 62, 40, "j", 1); line(55, 36, 62, 40, "j", 1);
  });
  for (const [x, y, r] of [[51, 46, 1.6], [57, 44, 2], [58, 48, 1.2], [54.4, 39.4, 0.8], [49.6, 48.4, 0.6]]) {
    ell(x, y, r, r, "i"); ell(x + 0.3, y + 0.4, r * 0.65, r * 0.65, "j"); dot(x + r * 0.5, y + r * 0.6, "l", 1);
  }
});
function scene(f, t) {
  const flip = f >= 40;
  const s = flip ? (f - 40) / 24 : 0;
  const lift = flip ? rd(sin(s * PI) * 8) : 0;
  const ang = s * PI;
  const rub = flip ? 0 : rd(6 * sin(f * PI / 5));
  put(torso);
  put(table);
  const cx = 27, cy = 43 - lift;
  if (!flip) put(wheel);
  else {
    const rr = max(5, 16 * abs(sin(ang)));
    part(() => { ell(cx, cy, 18, rr, rind); });
    part(() => { ell(cx, cy, 14, max(2.5, rr - 3), cheese); }, "i");
    ell(cx, cy, 9, max(1.5, rr * 0.55), P("kkl", "food"));
    curve([[cx - 8, cy - rr * 0.4], [cx - 5, cy - rr * 0.52], [cx - 2, cy - rr * 0.58]], 0.3, 0.3, "M");
  }
  put(wedge);
  const lx = flip ? cx - 17 : 14 + rub * 0.5, ly = flip ? cy + 1 : 41;
  const rx = flip ? cx + 17 : 31 + rub, ry = flip ? cy + 1 : 36 + abs(rub) * 0.2;
  part(() => {
    curve([[18, 30], [8, 36], [lx, ly]], 4, 2.6, blue);
    curve([[41, 30], [48, 33], [rx, ry]], 4, 2.6, blue);
  });
  if (!flip) part(() => {
    ell(rx - 1, ry + 2, 6, 3, white);
    line(rx - 4.6, ry + 2.6, rx + 2.6, ry + 3.4, "A", 1);
  });
  part(() => {
    ell(lx, ly, 3.4, 3, skin); ell(rx, ry, 3.4, 3, skin);
    for (let q = -1; q <= 1; q++) { line(lx + q * 1.3, ly + 1, lx + q * 1.3, ly + 2.8, "F", 1); line(rx + q * 1.3, ry + 1, rx + q * 1.3, ry + 2.8, "F", 1); }
  });
  const g2 = f % 20;
  if (g2 < 10) spark(55, 38, g2 < 2 || g2 > 7 ? 1 : g2 < 4 || g2 > 5 ? 2 : 4, "l", "W");
  if (!flip && f % 10 < 5) spark(12, 37, 2, "l", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return cheesemaker_hi;
},
function(){
const airplane_mode_hi = (() => {
const N = 60;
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

const button = bake(() => {
  const bx = 30, by = 37;
  part(() => { ell(bx, by + 2, 25, 25, P(["#1a2450", "#23386e"], "soft")); });
  part(() => { ell(bx, by, 25, 25, P(["#1a2450", "#23386e", "#2f64b4", "#4fa4e4"], "soft")); });
  part(() => { ell(bx, by, 21, 21, P(["#23386e", "#2f64b4", "#4fa4e4", "#6cbcf0"], "soft")); }, "q");
  for (let a = 3.5; a < 4.7; a += 0.02) dot(bx + cos(a) * 23, by + sin(a) * 23, "t", 2);
  for (let a = 0.5; a < 1.5; a += 0.03) dot(bx + cos(a) * 19.4, by + sin(a) * 19.4, "s", 1);
  dot(bx - 20, by + 1, "W", 3); dot(bx - 19, by - 5, "W", 2);
});
const plane = P(["#a7a8c0", "#d9dce8", "#ffffff"], "soft");
function scene(f, t) {
  const bx = 30, by = 37;
  put(button);
  let d = 0, sc = 1;
  if (f >= 10 && f < 28) d = Math.pow((f - 10) / 18, 2) * 46;
  else if (f >= 28 && f < 36) sc = 0;
  else if (f >= 36 && f < 48) d = -Math.pow(1 - (f - 36) / 12, 2) * 22;
  if (f >= 36 && f < 40) sc = 0.45 + (f - 36) * 0.1;
  if (f >= 20 && f < 28) sc = 1 - (f - 20) * 0.09;
  if (f < 10) d = (f % 10 < 5 ? 0 : 0.8) * (f > 3 ? 1 : 0);
  const cx = bx + d * 0.7071, cy = by - d * 0.7071;
  const Q = list => list.map(([x, y]) => [cx + (x - y) * 0.7071 * sc, cy + (x + y) * 0.7071 * sc]);
  if (sc > 0) {
    if (f >= 12 && f < 28) {
      for (let k = 0; k < 3; k++) {
        const o = k * 5 - 5;
        line(cx - 13 + o, cy + 13 + o, cx - 19 + o, cy + 19 + o, k === 1 ? "W" : "t", k === 1 ? 3 : 2);
      }
    }
    part(() => {
      poly(Q([[0, -17], [1.8, -15.8], [2.8, -13], [3, -6], [17, 3], [17, 7], [3, 3], [2.4, 10], [7, 14], [7, 16.5], [0, 14.5], [-7, 16.5], [-7, 14], [-2.4, 10], [-3, 3], [-17, 7], [-17, 3], [-3, -6], [-2.8, -13], [-1.8, -15.8]]), plane, 1.8);
      poly(Q([[0.5, -15], [2.6, -13], [3, -6], [16, 3.5], [16, 6], [3, 2.5], [2.4, 10], [6, 14], [6, 15], [0.5, 13]]), P(["#a7a8c0", "#d9dce8"], "soft"), 0.8);
    }, "q");
    if (sc > 0.6) {
      const seam = (a, b, c) => { const p = Q([a, b]); line(p[0][0], p[0][1], p[1][0], p[1][1], c, 1); };
      seam([0, -13], [0, 12], "W"); seam([-1.4, -13.6], [1.4, -13.6], "r");
      seam([-4, -3], [-13, 3], "A"); seam([4, -3], [13, 3], "A");
      seam([-8, 1], [-8, 3.4], "z"); seam([8, 1], [8, 3.4], "z");
    }
  }
  let arcs = 3;
  if (f >= 13 && f < 17) arcs = 2;
  else if (f >= 17 && f < 21) arcs = 1;
  else if (f >= 21 && f < 46) arcs = 0;
  else if (f >= 46 && f < 50) arcs = 1;
  else if (f >= 50 && f < 54) arcs = 2;
  const ax = 47, ay = 20;
  part(() => { ell(ax + 1, ay - 1, 2, 2, arcs > 0 ? P("rsstW") : P("zAB")); });
  for (let n = 1; n <= arcs; n++) {
    const r = 1 + n * 5;
    part(() => {
      for (let a = -1.48; a <= -0.08; a += 0.035) {
        const x = ax + cos(a) * r, y = ay + sin(a) * r;
        ell(x + 0.5, y + 0.5, 0.8, 0.8, a < -0.8 ? "t" : "s");
      }
    });
  }
  if (f >= 21 && f < 26) {
    front(() => {
      const k = f - 21;
      for (let i = 0; i < 4; i++) {
        const a = -1.45 + i * 0.45;
        dot(ax + cos(a) * (9 + k * 2), ay + sin(a) * (9 + k * 2), "s", 3);
      }
    });
  }
  if (f >= 26 && f < 36) spark(56, 33, f < 29 || f > 32 ? 1 : 3, "t", "W");
  if (f < 10 || f >= 54) spark(15, 26, f % 6 < 3 ? 2 : 1, "t", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return airplane_mode_hi;
},
function(){
const star_nosed_mole_hi = (() => {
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

const coat = P(["#1c100e", "#34201e", "#553228", "#7c4c34", "#ab6434"], "fur");
const pink = P(["#6e1423", "#b8446c", "#f07a9c", "#ffc0cc"], "soft");
const soil = P(["#4a2420", "#7a4028", "#ab6434", "#d89452"], "stone");
const body = bake(() => {
  part(() => { ell(34, 33, 23, 27, coat); });
  for (let i = 0; i < 240; i++) {
    const x = 13 + h2(i, 1) * 42, y = 8 + h2(i, 2) * 47;
    const dx = (x - 34) / 21, dy = (y - 33) / 25;
    if (dx * dx + dy * dy > 1) continue;
    line(x, y, x + dx * 1.2, y + 1.8, i % 3 ? (y < 24 ? "g" : "V") : "T", 1);
  }
  for (let i = 0; i < 5; i++) seg(28 + i * 3, 9, 26 + i * 4, 4 + abs(i - 2), 1.3, 0.3, coat);
  part(() => { ell(34, 30, 14, 13, P(["#34201e", "#553228", "#7c4c34", "#ab6434"], "fur")); }, "U");
});
const ground = bake(() => {
  part(() => { ell(34, 63, 27, 5, soil); ell(12, 61, 7, 3.6, soil); ell(56, 61, 7, 3.6, soil); });
  for (let i = 0; i < 60; i++) {
    const x = 9 + hash(i, 4) % 50 + (i % 2) * 0.5, y = 59 + hash(i, 6) % 6;
    clip(() => { dot(x, y, i % 3 === 0 ? "J" : "e", 2); if (i % 3 === 0) dot(x - 0.4, y - 0.4, "L", 1); });
  }
});
function scene(f, t) {
  const bob = sin(t * 4) > 0.5 ? 1 : 0;
  put(body, 0, bob);
  for (const x of [23, 45]) {
    if (f > 30 && f < 34) line(x - 2, 21 + bob, x + 2, 21 + bob, "K");
    else {
      part(() => { ell(x, 21 + bob, 2.2, 2.2, "Q"); }, "T");
      dot(x - 0.8, 20.2 + bob, "W", 3); dot(x + 0.8, 21.8 + bob, "z", 1);
    }
  }
  const cx = 34, cy = 33 + bob;
  for (let i = 0; i < 14; i++) {
    const a = i * PI * 2 / 14 + PI / 14;
    const w = sin(t * 6 + i * 2.3);
    const len = 11 + (i % 2) + w * 1.3, a2 = a + w * 0.12;
    part(() => {
      seg(cx + cos(a) * 4, cy + sin(a) * 4, cx + cos(a2) * len, cy + sin(a2) * len, 2.1, 1.2, pink);
    }, "a");
    dot(cx + cos(a2) * (len - 0.6) - 0.4, cy + sin(a2) * (len - 0.6) - 0.4, "E", 2);
  }
  part(() => { ell(cx, cy, 5.6, 5.2, pink); }, "C");
  for (let i = 0; i < 8; i++) seg(cx + cos(i * TAU / 8) * 2, cy + sin(i * TAU / 8) * 2, cx + cos(i * TAU / 8) * 4.8, cy + sin(i * TAU / 8) * 4.6, 0.7, 0.6, "CDE");
  ell(cx - 1.9, cy + 0.2, 0.9, 1.4, "a"); ell(cx + 1.9, cy + 0.2, 0.9, 1.4, "a");
  dot(cx - 1.6, cy - 2.8, "W", 2);
  const dig = sin(t * 4);
  const paw = (x, d, lift) => {
    const y = 44 - lift;
    part(() => { seg(34 + d * 15, 34 + bob, x, y - 2, 6.5, 5.5, coat); });
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = PI / 2 - d * (i - 1.4) * 0.42;
        seg(x + cos(a) * 9, y + sin(a) * 8, x + cos(a) * 14, y + sin(a) * 13, 1.6, 0.3, P("LMW"));
      }
    });
    part(() => {
      ell(x, y, 8.5, 7, pink, d * 0.35);
      for (let i = 0; i < 5; i++) {
        const a = PI / 2 - d * (i - 1.4) * 0.42;
        seg(x, y, x + cos(a) * 9.5, y + sin(a) * 8.5, 2.2, 1.8, pink);
      }
    });
    for (let i = 0; i < 4; i++) {
      const a = PI / 2 - d * (i - 0.9) * 0.42;
      line(x + cos(a) * 4, y + sin(a) * 3, x + cos(a) * 9, y + sin(a) * 8, "C", 1);
    }
    line(x - 5, y - 2, x - 3, y - 4.6, "E"); dot(x - 2.4, y - 5, "W", 2);
  };
  paw(16, -1, rd(max(0, dig) * 5));
  paw(52, 1, rd(max(0, -dig) * 5));
  put(ground);
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1;
    const s = (f / 12 + (d > 0 ? 0.5 : 0) + (i >> 1) * 0.13) % 1;
    const x = 34 + d * (22 + s * (6 + (i >> 1) * 2)), y = 58 - sin(s * PI) * (8 + (i >> 1) * 3);
    part(() => { ell(x, y, 1.6, 1.4, soil); });
    dot(x - d * 2, y + 1.6, "f", 2);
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
return star_nosed_mole_hi;
},
function(){
const tree_kangaroo_hi = (() => {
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

const coat = P(["#4a2420", "#7a4028", "#9a5540", "#ab6434", "#d89452"], "fur");
const cream = P(["#a5804e", "#c9a46e", "#ecd09a", "#fff2cc"], "fur");
const bark = P(["#24141a", "#34201e", "#553228", "#7c4c34"], "wood");
const leafP = P(["#1f4f3a", "#34793f", "#62ac45", "#aedb5c"], "soft");
function leaf(x, y, a) {
  part(() => { ell(x, y, 5, 2.8, leafP, a); seg(x + cos(a) * 3.6, y + sin(a) * 3.6, x + cos(a) * 6.4, y + sin(a) * 6.4, 1.2, 0.1, leafP); });
  line(x - cos(a) * 3.6, y - sin(a) * 3.6, x + cos(a) * 4, y + sin(a) * 4, "n", 1);
  for (const q of [-1.6, 0.8]) {
    for (const d of [-1, 1]) line(x + cos(a) * q, y + sin(a) * q, x + cos(a) * (q + 1.4) - sin(a) * d * 1.6, y + sin(a) * (q + 1.4) + cos(a) * d * 1.6, "n", 1);
  }
}
const branch = bake(() => {
  part(() => {
    curve([[6, 46], [18, 43], [38, 45], [54, 42], [61, 39]], 4, 3, bark);
    seg(50, 42, 57, 33, 2, 1.2, bark);
  });
  line(6, 45, 12, 44, "n"); line(30, 44, 37, 45, "n"); line(48, 43, 56, 41, "n");
  for (const [x, y] of [[8, 44], [32, 43], [34, 43.4], [52, 41]]) { dot(x, y, "o", 2); dot(x + 1, y - 0.5, "p", 1); }
  ell(45, 45, 1.6, 1.2, "T"); dot(45, 45, "e", 2);
});
const torso = bake(() => {
  part(() => { ell(30, 31, 13, 13, coat, -0.3); });
  part(() => { ell(34, 33, 7, 9, cream, -0.2); }, "g");
  part(() => { ell(24, 39, 9, 7, coat); seg(27, 43, 38, 45, 3.4, 3, coat); });
  for (const x of [36, 39]) dot(x, 48, "L", 3);
});
const head = bake(() => {
  part(() => { ell(40, 19, 12, 11, coat); });
  part(() => { ell(41, 23, 8, 6, cream); }, "g");
  curve([[40, 9], [40.6, 12], [41, 15.6]], 0.6, 0.3, "f");
  for (const x of [33, 47]) { dot(x, 23, "D", 3); dot(x + 1, 23.2, "C", 2); }
  for (const d of [-1, 1]) for (const q of [0, 1]) line(41 + d * 3, 23.4 + q, 41 + d * 7.4, 22.6 + q * 2.4, "M", 1);
});
function scene(f, t) {
  const sw = sin(t);
  const breathe = sin(t * 2) > 0.4 ? 1 : 0;
  put(branch);
  const tail = bez([21, 39], [9 + sw * 2, 42], [13 + sw * 7, 60], 10);
  part(() => {
    curve(tail, 4.4, 3.4, coat);
    ell(13 + sw * 7, 60, 3.4, 3.8, cream);
  });
  for (let k = 2; k < 9; k++) {
    const q = tail[k];
    line(q[0] - 2.6, q[1] - 0.6, q[0] - 1, q[1] + 1, "h", 1); line(q[0] + 1, q[1] + 0.4, q[0] + 2.6, q[1] + 1.4, "f", 1);
  }
  for (const [x, y, a] of [[58, 30, -0.8], [53, 31, -2.2], [60, 36, 0.3], [9, 39, -2.4], [10, 51, 2.4], [56, 46, 1]]) {
    leaf(x, y, a + sin(t * 2 + x) * 0.12);
  }
  put(torso, breathe * 0.5, 0, false);
  const tw = f % 24;
  const twitch = tw === 3 || tw === 4 || tw === 9 ? 0.35 : 0;
  part(() => {
    ell(31, 9, 3.6, 5.5, coat, -0.45);
    ell(49, 9 + twitch * 4, 3.6, 5.5, coat, 0.45 + twitch);
  });
  ell(31, 10, 1.6, 3, "CD", -0.45);
  ell(49, 10 + twitch * 4, 1.6, 3, "CD", 0.45 + twitch);
  const hy = breathe * 0.6;
  put(head, 0, hy);
  for (const x of [35, 45]) {
    if (f > 36 && f < 40) line(x - 1, 18 + hy, x + 2, 18 + hy, "K");
    else {
      ell(x, 17.6 + hy, 1.4, 1.9, "K");
      dot(x - 0.4, 16.8 + hy, "W", 2); dot(x + 0.6, 18.8 + hy, "F", 1);
    }
    line(x - 1.6, 14.8 + hy, x + 1.4, 14.4 + hy, "f", 1);
  }
  part(() => { ell(41, 22 + hy, 2.8, 2, P(["#553228", "#b8446c", "#f07a9c"], "soft")); });
  dot(40.2, 21 + hy, "E", 2);
  line(41, 24 + hy, 41, 26 + hy, "f", 1);
  curve([[39, 26 + hy], [40.4, 27.2 + hy], [41, 26.4 + hy]], 0.2, 0.2, "f");
  curve([[41, 26.4 + hy], [41.8, 27.2 + hy], [43.2, 26 + hy]], 0.2, 0.2, "f");
  part(() => {
    curve([[25, 30], [30, 39], [38, 40]], 3.8, 3, coat);
    curve([[40, 30], [49, 36], [47, 42]], 3.6, 3, coat);
  });
  part(() => {
    const paw = P(["#34201e", "#4a2420", "#553228", "#7c4c34"], "fur");
    ell(40, 41, 3.8, 3.2, paw); ell(48, 43, 3.6, 3.2, paw);
  });
  for (const x of [38, 40, 42]) {
    seg(x, 43.6, x + 0.2, 45.4, 0.6, 0.2, "LMW"); seg(x + 8, 44.6, x + 8.2, 46.4, 0.6, 0.2, "LMW");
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
return tree_kangaroo_hi;
},
function(){
const victoria_pigeon_hi = (() => {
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

const slate = P(["#1a2450", "#23386e", "#2f64b4", "#6c86b8", "#a7a8c0"], "fur");
const plum = P(["#4a1028", "#6e1423", "#a8202c", "#b8446c"], "fur");
const legs = bake(() => {
  part(() => {
    seg(34, 52, 33, 61, 1.8, 1.4, P("CD")); seg(43, 52, 44, 61, 1.8, 1.4, P("CD"));
    for (const x of [33, 44]) for (let q = 53; q < 61; q += 1.8) line(x - 1.2, q, x + 1.2, q + 0.3, "C", 1);
  });
  for (const x of [33, 44]) {
    part(() => {
      seg(x, 62, x - 5, 63, 0.9, 0.4, "CD"); seg(x, 61.6, x - 3, 61, 0.8, 0.4, "CD"); seg(x, 62, x + 3, 63.6, 0.9, 0.4, "CD");
    });
    dot(x - 5.6, 63.4, "M", 1); dot(x + 3.6, 64, "M", 1);
  }
});
const body = bake(() => {
  part(() => {
    poly([[48, 37], [65, 46], [64, 53], [58, 55], [46, 50]], x => P(x > 59 ? ["#a7a8c0", "#d9dce8"] : ["#23386e", "#2f64b4", "#4fa4e4"], "fur"), 1.6);
    for (let k = 0; k < 4; k++) line(48, 40 + k * 3, 59, 45 + k * 2.6, "q", 1);
  });
  part(() => { ell(37, 43, 18, 13, slate, 0.18); });
  part(() => { ell(27, 43, 9, 10, plum, 0.3); }, "q");
  for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
    const x = 21 + q * 4 + (r % 2) * 2, y = 38 + r * 4;
    curve([[x - 1.6, y], [x, y + 1.4], [x + 1.6, y]], 0.2, 0.2, "a");
  }
});
const wing = bake(() => {
  part(() => {
    poly([[33, 36], [46, 36], [58, 46], [59, 50], [46, 51], [36, 47]], P(["#23386e", "#2f64b4", "#4fa4e4"], "soft"), 2.4);
    poly([[35, 37], [45, 37], [52, 42], [38, 42]], P(["#2f64b4", "#4fa4e4", "#a6dcff"], "soft"), 1);
  }, "q");
  for (let r = 0; r < 3; r++) for (let q = 0; q < 4 - r; q++) {
    const x = 36 + q * 4.4 + r * 2, y = 38.4 + r * 1.8;
    curve([[x - 1.6, y - 0.6], [x + 0.4, y + 0.8], [x + 2.2, y - 0.2]], 0.2, 0.2, r ? "r" : "t");
  }
  poly([[36, 42], [42, 41], [50, 43], [55, 46], [47, 46], [40, 45]], P(["#a6dcff", "#ffffff"], "fur"), 0.6);
  poly([[40, 45], [47, 46], [55, 46], [58, 49], [50, 49], [44, 48]], P(["#6e1423", "#a8202c"], "fur"), 0.6);
  line(46, 49, 59, 50, "q", 1); line(42, 50, 52, 52, "q", 2);
  for (let k = 0; k < 5; k++) line(43 + k * 3, 43 + k * 0.6, 45 + k * 3, 48 + k * 0.4, "r", 1);
  for (let i = 0; i < 4; i++) { dot(35 + i * 4, 40, "t"); dot(37 + i * 4, 38, "W", 1); }
});
function scene(f, t) {
  const s = sin(t * 2);
  const hx = rd(s * 2), hy = rd(max(0, s) * 5 - max(0, -s));
  put(legs);
  put(body);
  part(() => { curve([[29, 43], [24 + hx * 0.5, 36 + hy * 0.5], [22 + hx, 29 + hy]], 8, 6.2, slate); }, "q");
  put(wing);
  const cx = 24 + hx, cy = 23 + hy;
  for (let i = 0; i < 11; i++) {
    const a = -PI + 0.28 + i * (PI - 0.3) / 10 + sin(t * 2 - i * 0.3) * 0.07;
    const len = 17 + (i % 2) * 0.6 - abs(i - 5) * 0.4;
    const x = cx + 2 + cos(a) * len, y = cy - 1 + sin(a) * len;
    part(() => {
      line(cx + 1, cy - 4, x, y, "A", 1);
      for (const q of [0.4, 0.55, 0.68, 0.8]) {
        const mx = cx + 1 + (x - cx - 1) * q, my = cy - 4 + (y - cy + 4) * q;
        for (const d of [-1, 1]) line(mx, my, mx + cos(a + d * 0.9) * 2.2, my + sin(a + d * 0.9) * 2.2, d < 0 ? "B" : "s", 1);
      }
      ell(x, y, 2.2, 2.2, P("sttWW"));
    }, "q");
    dot(x, y, "r", 3); dot(x - 0.8, y - 0.8, "W", 2);
  }
  part(() => { ell(cx, cy + 4, 8.5, 8, P(["#23386e", "#2f64b4", "#4fa4e4", "#a7a8c0"], "fur")); }, "q");
  part(() => {
    poly([[cx - 6, cy + 3], [cx - 1, cy + 1], [cx + 6, cy + 2], [cx + 4, cy + 6], [cx - 2, cy + 7], [cx - 7, cy + 7]], P("KQR", "soft"), 1.2);
  }, "q");
  if (f > 40 && f < 43) line(cx - 3, cy + 4, cx, cy + 4, "z");
  else {
    ell(cx - 1.5, cy + 4, 2.2, 2.2, "bcd");
    ell(cx - 1.6, cy + 4.1, 1.1, 1.2, "K"); dot(cx - 2.2, cy + 3.2, "W", 2);
  }
  part(() => {
    poly([[cx - 6, cy + 5], [cx - 11, cy + 6.8], [cx - 14, cy + 9.4], [cx - 13, cy + 11], [cx - 5, cy + 10]], P(["#2c2234", "#3d3a52", "#6c6a86", "#a7a8c0"], "metal"), 1.4);
    line(cx - 13, cy + 9.4, cx - 6, cy + 7.6, "A", 1);
    dot(cx - 14, cy + 10.2, "c", 3); dot(cx - 8, cy + 7, "B", 2);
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
return victoria_pigeon_hi;
},
function(){
const christmas_tree_worm_hi = (() => {
const N = 60;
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

const rockP = P(["#1a1220", "#2c2234", "#4a3a50", "#6c6a86", "#a7a8c0"], "stone");
const reef = bake(() => {
  part(() => {
    ell(34, 57, 30, 10, rockP); ell(15, 56, 11, 8, rockP); ell(52, 55, 12, 9, rockP); ell(35, 53, 9, 6, rockP);
  });
  for (let i = 0; i < 110; i++) {
    const x = 6 + h2(i, 2) * 56, y = 49 + h2(i, 8) * 14;
    clip(() => { dot(x, y, "Q", 2); dot(x, y + 0.8, "A", 1); });
  }
  for (const [x, y] of [[9, 54], [26, 59], [45, 56], [58, 55]]) curve([[x, y], [x + 4, y + 1.6], [x + 6, y + 4]], 0.2, 0.2, "K");
  part(() => { ell(10, 61, 7, 3, P("CDE", "food")); });
  part(() => { ell(36, 62, 6, 2.6, P("mnop", "food")); });
  part(() => { ell(59, 61, 5, 3, P("ijk", "food")); });
  for (let i = 0; i < 24; i++) {
    const [x, y, w, c] = [[10, 61, 6, "M"], [36, 62, 5, "p"], [59, 61, 4, "l"]][i % 3];
    dot(x - w + h2(i, 4) * w * 2, y - 1.6 + h2(i, 5) * 2.6, c, 1);
  }
});
function ext(k) {
  if (k < 30) return 1;
  if (k < 34) return 1 - (k - 29) / 4;
  if (k < 44) return 0;
  const s = min(1, (k - 43) / 14);
  return 1 - (1 - s) * (1 - s);
}
const tube = P("UVJL", "stone");
function crown(t, cx, base, h, w, ramp, hi, e, phase) {
  part(() => { ell(cx, base, 6, 4, tube); line(cx - 5, base + 1, cx + 5, base + 1.4, "U", 1); });
  ell(cx, base - 1, 3.5, 2, "Q");
  if (e <= 0.02) return;
  const H = h * e, main = P(ramp), deep = P(ramp.slice(0, 3));
  part(() => { seg(cx, base - 1, cx, base - 4 - H * 0.2, 2.6, 2, P("JLM")); });
  for (let n = 0; n < 6; n++) {
    const u = n / 6;
    const y = base - 5 - H * u * 0.92;
    const r = w * (1 - u * 0.82) * (0.45 + 0.55 * e);
    const sway = sin(t * 2 + phase + u * 2) * 1.6 * u;
    const tw = sin(t * 3 + n * 1.9 + phase);
    const x = cx + sway + tw * 1.2;
    part(() => {
      ell(x, y, r, r * 0.34 + 0.6, deep, -0.24 + tw * 0.08);
      for (let k = 0; k < 16; k++) {
        const a = k * PI / 8 + (t * 2 + n * 0.5) % (PI / 8);
        const ex = x + cos(a) * r, ey = y + sin(a) * r * 0.34 - cos(a) * r * 0.24;
        const fx = ex + cos(a) * 2.6, fy = ey + sin(a) * 1.4 + 1.8 * e;
        seg(ex, ey, fx, fy, 0.8, 0.2, main);
        line(x + (ex - x) * 0.3, y + (ey - y) * 0.3, ex, ey, k % 2 ? ramp[2] : ramp[1], 1);
        if (k % 2 === 0) dot(fx, fy, hi, 2);
      }
    }, ramp[0]);
    curve([[x - r * 0.7, y - 1], [x - r * 0.4, y - r * 0.22 - 0.6], [x - r * 0.1, y - r * 0.25 - 0.6]], 0.2, 0.2, hi);
    line(x, y, x + r * 0.6, y + 1, "W", 1);
  }
  const tx = cx + sin(t * 2 + phase + 2) * 1.6, ty = base - 6 - H;
  part(() => { seg(tx, ty + 4, tx, ty, 1.8, 0.4, main); dot(tx, ty - 0.8, hi, 2); }, ramp[0]);
}
function scene(f, t) {
  put(reef);
  crown(t, 21, 50, 40, 14, "abccd", "E", ext(f), 0);
  crown(t, 48, 48, 34, 13, "qrrst", "t", ext((f + 58) % 60), 2.4);
  if (f >= 33 && f < 45) {
    for (const [x, y] of [[21, 45], [48, 43]]) {
      const s = f - 33;
      back(() => {
        ell(x - 4 + sin(s) * 2, y - s, 1.4, 1.4, "t"); ell(x + 4 - sin(s) * 2, y - s * 1.6 - 2, 1, 1, "s");
        dot(x - 4.5 + sin(s) * 2, y - s - 0.5, "W", 2);
      });
    }
  }
  for (let i = 0; i < 6; i++) {
    const s = (f / 60 + i / 6) % 1;
    const x = [4, 35, 62, 33, 60, 8][i] + sin(s * 8 + i), y = 46 - s * 40;
    back(() => { ell(x + 0.5, y + 0.5, 0.9, 0.9, "s"); dot(x + 0.2, y + 0.2, "W", 2); dot(x + 1, y + 1, "t", 1); });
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
return christmas_tree_worm_hi;
},
function(){
const lahmacun_hi = (() => {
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

const dough = P(["#ab6434", "#d89452", "#c9a46e", "#ecd09a", "#fff2cc"], "food");
const sauce = P(["#6e1423", "#a8202c", "#c8322c", "#dc3a36"], (i, j) => (vn(i * 0.28, j * 0.28) - 0.5) * 0.75 + (h2(i, j) > 0.94 ? 0.25 : 0));
const herb = P("nop", "soft");
const base = bake(() => {
  part(() => { ell(34, 45, 30, 18, P("fgh", "food")); });
  part(() => { ell(34, 43, 30, 18, dough); });
  for (let i = 0; i < 70; i++) {
    const a = h2(i, 1) * TAU, r = 0.87 + h2(i, 2) * 0.1;
    const x = 34 + cos(a) * 30 * r, y = 43 + sin(a) * 18 * r;
    if (i % 4 === 0) { ell(x, y, 1.3, 0.8, P("fgh", "soft"), a + 1.57); dot(x, y, "f", 1); }
    else dot(x, y, i % 2 ? "h" : "M", 1);
  }
  part(() => { ell(34, 43, 25.5, 14.5, sauce); }, "g");
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4, r = sqrt((i + 0.5) / 150);
    const x = 34 + cos(a) * r * 23.6, y = 43 + sin(a) * r * 13;
    const k = hash(i, 7) % 5;
    if (k === 0) { ell(x, y, 0.8, 0.6, "d"); dot(x - 0.3, y - 0.3, "H", 1); }
    else if (k === 1) dot(x, y, "a", 2);
    else if (k === 2) { dot(x, y, "f", 2); dot(x, y - 0.4, "g", 1); }
    else if (k === 3) dot(x, y, "Z", 1);
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = sqrt((i + 0.5) / 26);
    const x = 34 + cos(a) * r * 22, y = 43 + sin(a) * r * 11.5;
    part(() => { ell(x, y, 1.8, 1.1, herb, a); }, "a");
    line(x - cos(a), y - sin(a), x + cos(a), y + sin(a), "n", 1);
    dot(x - 0.6, y - 0.6, "p", 1);
  }
  for (const [x, y] of [[23, 37], [31, 50], [42, 36]]) {
    part(() => { ell(x, y, 2.6, 2, P("BMW", "soft")); }, "b");
    dot(x, y, "x", 2); dot(x - 1, y - 0.8, "W", 2);
  }
  const zest = P(["#e0961f", "#ffcb3d", "#ffe94a", "#fff09a"], "food");
  const pith = P("LMW");
  const sector = (r0, a0, a1, rad) => {
    const pts = [[46, 46]];
    for (let k = 0; k <= 8; k++) pts.push([46 + cos(a0 + (a1 - a0) * k / 8) * rad, 46 + sin(a0 + (a1 - a0) * k / 8) * rad]);
    return pts;
  };
  part(() => {
    poly(sector(0, PI, TAU, 10.4), P("ijk", "food"), 1);
    poly(sector(0, PI, TAU, 8.8), pith, 0);
    for (let k = 0; k < 5; k++) poly(sector(0, PI + k * PI / 5 + 0.07, PI + (k + 1) * PI / 5 - 0.07, 7.6), zest, 0.9);
    ell(46, 45.6, 1.4, 1.1, pith);
    rect(36, 46, 21, 2.4, P("ijk", "food"), 0.6);
  }, "i");
  for (let k = 0; k < 16; k++) {
    const a = PI + 0.15 + h2(k, 3) * 2.8, r = 2.4 + h2(k, 5) * 4.4;
    line(46 + cos(a) * r, 46 + sin(a) * r, 46 + cos(a) * (r + 1), 46 + sin(a) * (r + 1), k % 2 ? "M" : "j", 1);
  }
  dot(40, 42, "W", 3); dot(41, 40, "W", 2);
  for (const [x, y] of [[13, 55], [33, 59], [52, 56], [60, 44], [29, 27]]) {
    ell(x + 0.5, y, 1.6, 0.9, P("fgh", "soft")); dot(x, y, "f", 2);
  }
});
function scene(f, t) {
  const curl = 0.5 - 0.5 * cos(t);
  put(base);
  const rw = 4 + curl * 4, ex = 5 + curl * 5;
  part(() => {
    poly([[ex, 34], [ex + rw, 32], [ex + rw + 2, 55], [ex + 1, 52]], x => P(x < ex + rw * 0.4 ? ["#ecd09a", "#fff2cc"] : x < ex + rw * 0.75 ? ["#c9a46e", "#ecd09a"] : ["#ab6434", "#d89452"], "food"), 1.6);
    ell(ex + rw * 0.55, 33, rw * 0.62 + 1, 3, P("JLM", "food"), -0.25);
    ell(ex + rw * 0.75, 53, rw * 0.62 + 1, 3, P("hJL", "food"), 0.2);
  });
  ell(ex + rw * 0.55, 33, rw * 0.38, 1.5, sauce, -0.25);
  curve([[ex + rw * 0.3, 33.4], [ex + rw * 0.55, 32.2], [ex + rw * 0.8, 33]], 0.2, 0.2, "o");
  dot(ex + 2, 40, "g"); dot(ex + 3, 41, "g", 1); dot(ex + 2, 47, "h"); dot(ex + 3, 46, "g", 1);
  steam(20, 24, 17, t, 0);
  steam(34, 22, 18, t, 5);
  steam(49, 25, 16, t, 9);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return lahmacun_hi;
},
function(){
const banh_xeo_hi = (() => {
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

const banana = P(["#1f4f3a", "#34793f", "#62ac45", "#aedb5c"], (i, j) => (vn(i * 0.06, j * 0.5) - 0.5) * 0.2 + ((((i + j * 3) % 9) + 9) % 9 === 0 ? -0.2 : 0));
const crust = P(["#ab6434", "#e0961f", "#f2a81d", "#ffcb3d", "#ffe94a", "#fff09a"], (i, j) => (vn(i * 0.3, j * 0.3) - 0.5) * 0.3 + (h2(i >> 1, j >> 1) > 0.93 ? -0.3 : 0) + (h2(i, j) > 0.97 ? 0.25 : 0));
const under = bake(() => {
  part(() => { poly([[2, 52], [12, 43], [52, 41], [66, 49], [56, 61], [16, 63]], banana, 2.4); });
  curve([[3, 52.4], [34, 53], [65, 49.4]], 0.5, 0.4, "p");
  for (let x = 8; x < 62; x += 5) { line(x, 52.6, x + 5, 45, "o", 1); line(x, 53.6, x + 4, 61, "m", 1); }
  part(() => { poly([[8, 46], [16, 52], [30, 56], [46, 55], [58, 48], [60, 52], [50, 59], [30, 61], [14, 57], [7, 50]], P("ijkXY", "food"), 2); });
  part(() => { poly([[9, 45], [58, 45], [57, 51], [46, 56], [30, 56], [16, 53], [9, 49]], P("efg", "food"), 1); });
  for (let i = 0; i < 17; i++) {
    const x = 12 + i * 2.7, y = 47 + hash(i, 1) % 4 + sin(i / 16 * PI) * 3;
    part(() => { curve([[x, y - 3], [x + (i % 2 ? 3 : -2), y + 1], [x + (i % 3) * 2, y + 4]], 0.9, 0.7, P("BMW")); }, "J");
    dot(x, y - 4, "Y", 3); dot(x + 0.6, y - 3.4, "L", 1);
  }
  for (const [x, y, d] of [[19, 52, 1], [34, 55, -1], [49, 51, 1]]) {
    const shrimp = P(["#a8202c", "#ff8a2a", "#ff8a2a", "#f6b88a"], "soft");
    part(() => {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const a = PI * 0.1 + k * PI * 0.14;
        pts.push([x + cos(a * d) * 4.6, y + sin(a) * 4]);
      }
      curve(pts, 2.6, 1, shrimp);
      for (let k = 2; k < 9; k += 2) {
        const p = pts[k];
        line(x + (p[0] - x) * 0.55, y + (p[1] - y) * 0.55, x + (p[0] - x) * 1.45, y + (p[1] - y) * 1.45, "M", 1);
      }
      const e = pts[10];
      seg(e[0], e[1], e[0] + d * 2.2, e[1] - 1.4, 0.9, 0.3, "bcd");
      seg(e[0], e[1], e[0] + d * 2.6, e[1] + 0.6, 0.9, 0.3, "bcd");
    }, "a");
    dot(x + d * 4, y + 0.4, "K", 2);
  }
});
const crepe = bake(() => {
  const top = [];
  for (let k = 0; k <= 28; k++) {
    const a = PI + k * PI / 28;
    top.push([34 + cos(a) * 28, 45 + sin(a) * 23]);
  }
  for (const q of [[57, 49], [50, 46], [43, 49], [35, 46], [27, 49], [19, 46], [11, 49]]) top.push(q);
  part(() => {
    poly(top, crust, 5);
  });
  for (let i = 0; i < 90; i++) {
    const a = PI + h2(i, 1) * PI, r = 0.83 + h2(i, 2) * 0.13;
    const x = 34 + cos(a) * 28 * r, y = 45 + sin(a) * 23 * r;
    dot(x, y, i % 3 ? "g" : "f", i % 4 ? 2 : 3); dot(x, y - 0.6, "k", 1);
  }
  for (const [x, y, rx] of [[25, 33, 3.4], [43, 37, 3], [37, 28, 2.2]]) {
    ell(x, y, rx, rx * 0.6, P(["#e0961f", "#f2a81d", "#ffcb3d"], "food"), 0.4);
    ell(x, y, rx * 0.5, rx * 0.3, P("gXj", "food"), 0.4);
  }
  curve([[17, 33], [19.4, 29], [23, 26.6]], 0.5, 0.4, "M");
  line(24, 26, 28, 24.6, "M", 2); dot(17, 34.6, "W", 3);
});
const garnish = bake(() => {
  for (const [x, y, a] of [[6, 56, 2.4], [11, 60, 3], [8, 51, 3.6], [61, 55, 0.6], [56, 59, 0.2], [61, 50, -0.4]]) {
    part(() => { ell(x, y, 5, 3, P("mnopp", "soft"), a); });
    line(x - cos(a) * 3.6, y - sin(a) * 3.6, x + cos(a) * 3.6, y + sin(a) * 3.6, "p", 1);
    for (const q of [-1.4, 1]) for (const d of [-1, 1]) line(x + cos(a) * q, y + sin(a) * q, x + cos(a) * (q + 1.3) - sin(a) * d * 1.7, y + sin(a) * (q + 1.3) + cos(a) * d * 1.7, "n", 1);
  }
  part(() => { ell(51, 58, 3.6, 3.2, P("bcd", "soft")); ell(51, 58, 2, 1.6, P("GHI")); }, "a");
  for (let k = 0; k < 5; k++) dot(51 + cos(k * 1.26) * 1.2, 58 + sin(k * 1.26), "M", 1);
  dot(49.6, 56.4, "W", 2);
});
function scene(f, t) {
  put(under);
  put(crepe, 0, sin(t) > 0.5 ? -1 : 0);
  put(garnish);
  steam(22, 19, 14, t, 0);
  steam(35, 18, 15, t, 5);
  steam(49, 21, 14, t, 9);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return banh_xeo_hi;
},
function(){
const kunafa_hi = (() => {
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

const noodleP = ["iXk", "Xkl", "jXk", "ZjX", "klM"].map(s => P(s, "soft"));
function noodle(x, y) {
  const h = hash(floor((x * 2 + y) / 5), floor(y * 2)) % 9;
  return noodleP[h < 1 ? 4 : h < 4 ? 1 : h < 6 ? 0 : h < 8 ? 2 : 3];
}
const sideP = ["ij", "jX", "gj", "Xk"].map(s => P(s, "food"));
function side(x, y) { return sideP[hash(floor(x / 2), floor(y * 1.5)) % 4]; }
const nut = P("nop", "soft");
const dish = bake(() => {
  part(() => { ell(33, 55, 31, 10, P("zABBW", "metal")); });
  ell(33, 54, 27, 7.5, P("zA", "soft"));
  for (let a = 0.15; a < 3; a += 0.06) dot(33 + cos(a) * 29, 55 + sin(a) * 8.8, "B", 1);
  part(() => {
    const pts = [[7, 42], [59, 42]];
    for (let k = 0; k <= 16; k++) {
      const x = 59 - k * 3.25;
      pts.push([x, 50 + sqrt(max(0, 1 - Math.pow((x - 33) / 26, 2))) * 8]);
    }
    poly(pts, side, 2);
  });
  for (let x = 8; x < 59; x += 0.5) {
    const b = 45 + sqrt(max(0, 1 - Math.pow((x - 33) / 26, 2))) * 8;
    dot(x, b + 2 + 0.6 * sin(x * 0.9), hash(x * 2, 1) % 3 ? "M" : "W", 2);
    if (hash(x * 2, 4) % 11 === 0) line(x, b + 2.4, x, b + 4.6, "M", 2);
  }
  part(() => {
    const pts = [];
    for (let k = 0; k < 40; k++) pts.push([33 + cos(k * TAU / 40) * 26, 42 + sin(k * TAU / 40) * 11]);
    poly(pts, noodle, 3);
  }, "i");
  for (let i = 0; i < 260; i++) {
    const a = i * 2.4, r = sqrt((i + 0.5) / 260);
    const x = 33 + cos(a) * r * 24.4, y = 42 + sin(a) * r * 10;
    const d = h2(i, 3) * TAU;
    line(x, y, x + cos(d) * 1.6, y + sin(d) * 0.7, i % 5 === 0 ? "l" : i % 5 < 3 ? "X" : "i", 1);
  }
  part(() => { poly([[36, 43], [59, 40], [57, 49], [50, 52]], P("efg", "food"), 1); });
  poly([[36, 43], [50, 52], [50, 56], [36, 48]], P("LMW", "soft"), 0.8);
  poly([[37, 44], [58, 41], [55, 45], [41, 46]], P("UVg", "food"), 0);
  line(36, 46, 50, 54, "j", 1);
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, r = sqrt((i + 0.5) / 60);
    const x = 25 + cos(a) * r * 13, y = 40 + sin(a) * r * 6;
    if (i % 3 === 0) ell(x, y, 0.9, 0.6, nut, a);
    else dot(x, y, i % 2 ? "o" : "p", 2);
    dot(x + 0.6, y + 0.6, "n", 1);
  }
});
const slice = bake(() => {
  const wx = 47, wy = 26;
  part(() => {
    poly([[wx - 11, wy + 1], [wx + 12, wy - 3], [wx + 11, wy + 5], [wx + 1, wy + 11], [wx - 11, wy + 7]], side, 1.6);
    poly([[wx - 11, wy + 4], [wx + 1, wy + 7], [wx + 11, wy + 1], [wx + 11, wy + 3], [wx + 1, wy + 9], [wx - 11, wy + 6]], P("LMW", "soft"), 0.6);
  });
  for (const x of [-8, -3, 5, 8]) line(wx + x, wy + (x < 1 ? 7 : 5.6 - x * 0.4), wx + x, wy + (x < 1 ? 9.4 : 8.6 - x * 0.4), "M", 2);
  part(() => { poly([[wx - 11, wy + 1], [wx - 2, wy - 6], [wx + 12, wy - 3], [wx + 1, wy + 6]], noodle, 1.6); }, "i");
  for (let i = 0; i < 50; i++) {
    const u = h2(i, 1), v = h2(i, 2);
    const x = wx - 11 + u * 9 + v * 13, y = wy + 1 - u * 7 + v * 4.6;
    line(x, y, x + 1.4, y + (i % 2 ? 0.6 : -0.6), i % 3 ? "X" : "l", 1);
  }
  for (let i = 0; i < 18; i++) {
    const x = wx - 5 + hash(i, 4) % 12, y = wy - 3 + hash(i, 9) % 6;
    clip(() => { ell(x, y, 0.8, 0.6, nut, i); dot(x + 0.6, y + 0.6, "n", 1); });
  }
});
function scene(f, t) {
  const up = 0.5 - 0.5 * cos(t);
  const dy = rd(up * 9);
  put(dish);
  const wx = 47, wy = 26 - dy;
  const cheese = P("MMW", "soft");
  for (const [ax, ay, bx, by, o] of [[41, 46, wx - 7, wy + 7, 0], [46, 50, wx - 1, wy + 11, 1.6], [53, 46, wx + 8, wy + 8, 3.1]]) {
    part(() => {
      const mx = (ax + bx) / 2 + sin(t * 2 + o) * 1.5, my = (ay + by) / 2 + 2;
      curve(bez([ax, ay], [mx, my], [bx, by], 10), 1.3, 1.3, cheese);
      ell(ax, ay, 3, 2, cheese);
      ell(bx, by - 1, 2.6, 2.4, cheese);
    }, "J");
    curve(bez([ax - 0.5, ay], [(ax + bx) / 2 + sin(t * 2 + o) * 1.5 - 0.5, (ay + by) / 2 + 2], [bx - 0.5, by], 8), 0.2, 0.2, "W");
  }
  put(slice, 0, -dy);
  steam(15, 27, 16, t, 0);
  steam(27, 24, 17, t, 6);
  const s = f % 32;
  if (s < 12) spark(16, 40, s < 3 || s > 8 ? 1 : 3, "l", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return kunafa_hi;
},
function(){
const gohei_mochi_hi = (() => {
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

const skew = P(["#ab6434", "#c9a46e", "#ecd09a", "#fff2cc"], "soft");
const rice = P(["#a5804e", "#c9a46e", "#ecd09a", "#fff2cc", "#ffffff"], "soft");
const miso = P(["#4a2420", "#7a4028", "#ab6434", "#f2a81d", "#d89452"], (i, j) => (vn(i * 0.13, j * 0.13) - 0.5) * 0.4);
const mochi = bake(() => {
  const cx = 39, cy = 31, ang = -PI / 4;
  part(() => {
    seg(8, 63, 31, 40, 3.2, 4.2, skew);
    seg(30, 41, 40, 31, 4.2, 4.2, skew);
  });
  line(8, 62, 22, 48, "M", 2); line(10, 63, 29, 44, "J", 1); line(11, 64, 30, 45, "g", 1);
  part(() => { ell(cx, cy, 27, 18.5, rice, ang); });
  for (let i = 0; i < 150; i++) {
    const x = 17 + h2(i, 3) * 45, y = 8 + h2(i, 5) * 46;
    const u = (x - cx) * 0.707 - (y - cy) * 0.707, v = (x - cx) * 0.707 + (y - cy) * 0.707;
    if ((u * u) / 670 + (v * v) / 310 > 0.92) continue;
    ell(x, y, 1.2, 0.7, rice, h2(i, 8) * PI);
    dot(x + 0.6, y + 0.8, "J", 1);
  }
  part(() => {
    ell(cx + 0.5, cy - 0.5, 23.5, 15, miso, ang);
    for (let i = 0; i < 9; i++) {
      const u = -18 + i * 4.5, sd = i % 2 ? 1 : -1;
      const v = sd * 13 * sqrt(max(0, 1 - (u / 23.5) * (u / 23.5)));
      ell(cx + u * 0.707 + v * 0.707, cy - u * 0.707 + v * 0.707, 2.4, 2.4, P(sd < 0 ? "Xhh" : "fgg", "soft"));
    }
  }, "f");
  for (const [x, y, rx, ry] of [[47, 20, 4.5, 2.4], [36, 26, 3.6, 2], [44, 33, 4, 2.2], [31, 38, 3.4, 2], [53, 24, 2.4, 3], [39, 43, 2.6, 1.6], [37, 17, 2.2, 1.4]]) {
    ell(x, y, rx, ry, P("efg", "food"), ang);
    ell(x + 0.5, y + 0.5, rx * 0.55, ry * 0.55, P("Tef", "food"), ang);
    dot(x - rx * 0.6, y - 1, "Z", 2); dot(x + rx * 0.5, y + 0.8, "i", 1);
    curve([[x - rx * 0.8, y - 0.4], [x - rx * 0.3, y - ry * 0.9], [x + rx * 0.3, y - ry * 1.1]], 0.2, 0.2, "X");
  }
  curve([[28, 33], [29.6, 28], [33, 24]], 0.5, 0.4, "L");
  line(36, 21, 42, 16, "L", 2); line(29, 34, 32, 29, "M", 1); line(37, 20, 41, 16.6, "W", 1);
  dot(45, 14, "M"); dot(46, 14, "L"); dot(47, 13, "M");
  for (let i = 0; i < 46; i++) {
    const x = 22 + h2(i, 13) * 36, y = 14 + h2(i, 17) * 34;
    clip(() => {
      if (i % 3 === 0) dot(x, y, "e", 2);
      else { ell(x, y, 0.7, 0.5, "M", i); dot(x, y + 0.7, "f", 1); }
    });
  }
});
function scene(f, t) {
  put(mochi);
  const p = (f % 48) / 48;
  const sx = 27 + p * 30, sy = 40 - p * 28;
  if (p < 0.85) spark(sx, sy, p < 0.1 || p > 0.75 ? 1 : 3, "l", "W");
  if (f % 16 < 8) spark(48, 34, f % 16 < 2 || f % 16 > 5 ? 1 : 2, "l", "W");
  steam(13, 33, 26, t, 0);
  steam(23, 20, 16, t, 6);
  steam(58, 58, 17, t, 3);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return gohei_mochi_hi;
}
]);
