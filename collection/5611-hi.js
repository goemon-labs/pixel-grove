window.pixelBatch("5611-hi",[
function(){
const cirque_bowl_hi = (() => {
  const SIZE = 72, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  // 雲の影がかかった所を青暗くする
  function dim(q) {
    for (let y = 2; y < W - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = y * W + x, c = g[i];
        if (!c) continue;
        const u = x / Z - 0.5, v = y / Z - 0.5;
        let m = 9;
        for (const e of q) m = Math.min(m, ((u - e[0]) / e[2]) ** 2 + ((v - e[1]) / e[3]) ** 2);
        if (m < 0.78 || (m < 1 && ((x + y) & 1))) g[i] = rgbp((c & 255) * 0.6 | 0, ((c >> 8) & 255) * 0.66 | 0, ((c >> 16) & 255) * 0.8 | 0);
      }
    }
  }
  function scene(f, t) {
    still("land", () => {
      // すり鉢の地盤
      part(() => { ell(36, 49, 31, 17, R.steel, TEX.stone, 0.12, 0.6); });
      // 岩の面。斜めの筋と割れ目で岩肌を出す
      const rock = (base, dir) => (lx, ly, x, y) => {
        const s = (lx * dir + ly * 0.45 + nz(x >> 1, y >> 2) * 7 + 90) % 6.4;
        const v = base + (s < 1.1 ? -0.14 : s < 2.3 ? 0.1 : 0) + nz(x, y) * 0.16 + nz(x * 3, y) * 0.08 - (ly - 24) * 0.003;
        return pick(R.steel, v, x, y);
      };
      part(() => {
        poly([[7, 46], [8.6, 33], [10, 24], [13, 27], [16, 28], [19, 19], [22, 12], [25, 18], [28, 24], [32, 14], [36, 6], [39, 14], [43, 22], [46, 18], [50, 13], [53, 20], [56, 27], [59, 24], [62, 21], [64, 34], [66, 46], [52, 40], [36, 37], [20, 40]], rock(0.56, 1));
        poly([[36, 6], [43, 22], [41, 30], [40, 38], [37, 24]], rock(0.34, -0.8));
        poly([[22, 12], [28, 24], [27, 38], [25, 30], [23, 26]], rock(0.33, -0.8));
        poly([[50, 13], [56, 27], [54, 40], [50, 28]], rock(0.33, -0.8));
        // 雪
        const snow = (pts) => {
          poly(pts, (lx, ly, x, y) => pick(R.cream, 0.98 - (ly - 6) * 0.008 + nz(x, y) * 0.08, x, y));
        };
        snow([[36, 6], [39, 12], [41, 17], [38, 15], [36, 20], [34, 15], [31, 17], [33, 12]]);
        snow([[22, 12], [24.6, 16], [26, 20], [23, 19], [21, 23], [20, 19], [18, 21], [20, 16]]);
        snow([[50, 13], [53, 19], [55, 24], [51, 21], [49, 25], [48, 20], [46, 20], [48, 16]]);
        line(36.6, 8, 40, 15, R.blue[13]); line(50.6, 15, 53.6, 21, R.blue[13]);
        for (const p of [[[36, 24], [35, 28], [34, 34]], [[22, 28], [21, 31], [20, 36]], [[50, 29], [48, 33], [47, 36]], [[14, 32], [13.6, 36], [13, 40]], [[58, 30], [59, 35], [60, 40]]]) curve(p, R.steel[3], 2);
        curve([[30, 26], [29, 32]], R.steel[13]); curve([[44, 27], [45, 33]], R.steel[13]);
        curve([[36.6, 22], [33, 29], [31, 36]], R.steel[11]);
      });
      // 左右の壁
      part(() => {
        poly([[5, 52], [5.6, 36], [6, 22], [10, 16], [12, 22], [14, 29], [19, 34], [21, 40], [23, 46], [20, 58], [10, 58]], rock(0.68, -1));
        poly([[10, 16], [14, 29], [12, 30], [10, 26], [7, 28], [8, 20]], R.cream, TEX.soft);
        curve([[11, 32], [13, 37], [16, 44]], R.steel[5], 2); curve([[8, 40], [11, 50]], R.steel[6], 2); curve([[17, 40], [19, 50]], R.steel[3]);
      });
      part(() => {
        poly([[67, 52], [66.6, 38], [66, 24], [61, 14], [58, 23], [56, 30], [52, 36], [50, 42], [49, 47], [52, 58], [62, 58]], rock(0.4, 1));
        poly([[61, 14], [63.4, 18], [65, 24], [62, 23], [60, 28], [59, 24], [57, 26], [58, 22]], R.cream, TEX.soft);
        curve([[58, 34], [57, 40], [54, 46]], R.steel[2], 2); curve([[64, 34], [62, 42], [60, 50]], R.steel[11]);
      });
      // 残雪
      part(() => { ell(22, 46, 8, 3.5, R.cream, TEX.stone, 0.45, 1); ell(17, 50, 4, 2.5, R.cream, TEX.stone, 0.4, 0.95); curve([[17, 47], [22, 45.6], [27, 47]], R.blue[12]); });
      part(() => { ell(50, 45, 6, 2.6, R.cream, TEX.stone, 0.45, 1); ell(46, 58, 5, 2, R.cream, TEX.stone, 0.4, 0.95); });
      // 碧い池
      part(() => {
        ell(35, 52, 15.2, 7.2, R.cream, TEX.stone, 0.2, 0.75);
        ell(35, 52, 13.6, 5.9, (lx, ly, x, y) => {
          const d = ((lx - 35) / 13.6) ** 2 + ((ly - 52.6) / 5.9) ** 2;
          return pick(R.teal, 0.82 - (1 - d) * 0.45 - (ly < 49 ? 0.25 : 0) + nz(x >> 2, y * 2) * 0.1, x, y);
        });
        curve([[24, 49.6], [29, 47.8], [35, 47.2], [42, 47.8], [46, 49.4]], R.teal[4], 2);
      });
      // 手前の岩と草
      part(() => {
        ell(12, 58, 6, 4, R.steel, TEX.stone); ell(59, 59, 7, 4, R.steel, TEX.stone); ell(29, 63, 5, 2.5, R.steel, TEX.stone, 0.2, 0.95);
        line(10, 56.6, 14, 55.6, R.steel[15]); line(56, 57.4, 61, 56.6, R.steel[15]);
      });
      for (const q of [[18, 60], [23, 62], [39, 63], [52, 62], [16, 55], [55, 54], [44, 61], [33, 60.6]]) {
        line(q[0], q[1], q[0] - 1.4, q[1] - 2.2, R.leaf[9], 2); line(q[0] + 0.6, q[1], q[0] + 2, q[1] - 3.2, R.leaf[13]);
        line(q[0], q[1], q[0] + 2.4, q[1] - 0.6, R.leaf[6], 2); line(q[0], q[1], q[0] - 0.2, q[1] - 2.8, R.leaf[11]);
      }
    });
    const r = f % 24;
    line(26 + r / 6, 50, 30 + r / 6, 50, R.teal[13]); line(38 - r / 8, 55, 43 - r / 8, 55, R.teal[14]); line(33, 48.6, 35, 48.6, R.teal[17]);
    line(30 + r / 10, 53.4, 32 + r / 10, 53.4, R.teal[15]);
    // 雲の影
    const cx = -14 + f * 100 / 48;
    dim([[cx, 34, 12, 8], [cx + 9, 38, 10, 7], [cx - 8, 39, 8, 5]]);
    // 雲
    const wx = 8 + ((f * 56 / 48) % 56);
    const puff = (x, y, rx, ry) => ell(x, y, rx, ry, R.cream, TEX.soft, 0.55, 1);
    if (wx > 12 && wx < 58) part(() => { puff(wx, 9, 5, 2.6); puff(wx + 4, 10, 4, 2.1); puff(wx - 4, 10, 3.6, 2.1); puff(wx + 1, 7.8, 2.8, 2); });
    else part(() => { puff(wx > 40 ? 58 : 13, 9, 3.2, 1.9); });
    fx(() => spark(30, 51, f % 16 < 4 ? 1.6 : 0, R.teal[13], R.cream[17]));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cirque_bowl_hi;
},
function(){
const hamsa_charm_hi = (() => {
  const SIZE = 72, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    still("hand", () => {
      // 吊り輪
      part(() => { ell(34, 7.5, 4.7, 4.2, R.steel, TEX.metal); ell(34, 7.5, 2.3, 1.9, R.dark, null, 0.05, 0.35); });
      // 手のひら（左右対称の銀細工）
      part(() => {
        const silver = cyl(12, 58, R.steel, TEX.speck);
        seg(34, 15, 34, 35, 4.8, 4.8, cyl(29, 39, R.steel, TEX.speck));
        seg(25, 20, 25.5, 36, 4.4, 4.4, cyl(21, 30, R.steel, TEX.speck));
        seg(43, 20, 42.5, 36, 4.4, 4.4, cyl(39, 48, R.steel, TEX.speck));
        seg(21, 36, 14, 33, 6, 3.5, R.steel, TEX.speck, 0.3, 0.95);
        seg(14, 33, 11, 27, 3.5, 2.6, R.steel, TEX.speck, 0.3, 0.95);
        seg(47, 36, 54, 33, 6, 3.5, R.steel, TEX.speck, 0.15, 0.8);
        seg(54, 33, 57, 27, 3.5, 2.6, R.steel, TEX.speck, 0.15, 0.8);
        poly([[20, 27], [48, 27], [50, 40], [46, 48], [34, 52], [22, 48], [18, 40]], silver);
      });
      // 指の分かれ目と彫り
      line(29.6, 17, 29.6, 30, R.steel[4], 2); line(30.8, 17, 30.8, 30, R.steel[16]);
      line(38.2, 17, 38.2, 30, R.steel[4], 2); line(39.4, 17, 39.4, 30, R.steel[13]);
      curve([[11, 28], [12.6, 32], [16, 35]], R.steel[16]); curve([[57, 28], [55.4, 32], [52, 35]], R.steel[14]);
      for (const x of [25, 34, 43]) {
        const top = x === 34 ? 13 : 18;
        curve([[x - 2.6, top + 1], [x, top - 0.8], [x + 2.6, top + 1]], R.steel[16]);
      }
      // 青い象嵌
      for (const q of [[25, 21], [34, 17], [43, 21], [25, 27], [34, 23], [43, 27]]) {
        ell(q[0], q[1], 2.5, 2.9, R.steel, null, 0.15, 0.65);
        ell(q[0], q[1], 1.9, 2.3, R.blue, TEX.speck, 0.15, 0.85);
        dot(q[0] - 0.7, q[1] - 0.9, R.blue[15], 0.5);
      }
      ell(16, 34, 2.1, 2.1, R.blue, null, 0.2, 0.9); ell(52, 34, 2.1, 2.1, R.blue, null, 0.15, 0.75);
      dot(15.4, 33.4, R.blue[15], 0.4); dot(51.4, 33.4, R.blue[14], 0.4);
      for (let k = 0; k < 17; k++) {
        const a = 0.25 + k * (Math.PI - 0.5) / 16;
        const x = 34 + Math.cos(a) * 13.4, y = 39 + Math.sin(a) * 10.4;
        dot(x, y, k % 2 ? R.blue[5] : R.steel[5], k % 2 ? 0.7 : 0.45);
        dot(34 + Math.cos(a) * 15, 39 + Math.sin(a) * 11.8, R.steel[15], 0.3);
      }
    });
    // 中央の目
    const blink = f >= 36 && f < 40;
    part(() => {
      poly([[22, 39], [24.4, 36.4], [27, 34.4], [30.6, 32.6], [34, 32], [37.4, 32.6], [41, 34.4], [43.6, 36.4], [46, 39], [41, 44], [34, 46], [27, 44]], R.blue, TEX.speck);
      if (!blink) {
        poly([[25, 39], [27, 37.2], [29, 36], [34, 34.5], [39, 36], [41, 37.2], [43, 39], [39, 42], [34, 43.5], [29, 42]], vg(34.5, 43.5, R.cream, null, 1, 0.55));
        ell(34, 39, 4.7, 4.7, R.blue, TEX.speck, 0.15, 0.85);
        for (let i = 0; i < 14; i++) { const a = i * TAU / 14; line(34 + Math.cos(a) * 2.6, 39 + Math.sin(a) * 2.6, 34 + Math.cos(a) * 4, 39 + Math.sin(a) * 4, i % 2 ? R.blue[11] : R.blue[3]); }
        ell(34, 39, 2.2, 2.2, R.dark, null, 0, 0.25);
        ell(33, 37.8, 1.1, 1.1, tone(R.cream, 1)); dot(35.6, 40.6, R.blue[13], 0.45);
        curve([[25, 39], [29, 36], [34, 34.3], [39, 36], [43, 39]], R.blue[1], 2);
      } else {
        curve([[25.4, 39], [29, 41.2], [34, 42.2], [39, 41.2], [42.6, 39]], R.blue[13], 3);
        line(30, 42.8, 28.8, 45, R.blue[1], 2); line(34, 43.6, 34, 46, R.blue[1], 2); line(38, 42.8, 39.2, 45, R.blue[1], 2);
      }
    });
    // 小鈴の房
    [[24, 48, 9], [34, 52, 7], [44, 48, 9]].forEach((q, i) => {
      const a = 0.22 * Math.sin(t * 2 + i * 1.1);
      const x = q[0] + Math.sin(a) * q[2], y = q[1] + Math.cos(a) * q[2];
      line(q[0], q[1], x, y, R.steel[9], 2);
      for (let j = 2; j < q[2] - 2; j += 3) {
        const u = q[0] + (x - q[0]) * j / q[2], v = q[1] + (y - q[1]) * j / q[2];
        ell(u, v, 1.35, 1.35, R.blue, null, 0.25, 0.95);
        dot(u - 0.4, v - 0.4, R.blue[15], 0.3);
      }
      part(() => {
        poly([[x - 1.6, y - 1], [x + 1.6, y - 1], [x + 2.4, y + 1.4], [x + 3.7, y + 4], [x - 3.7, y + 4], [x - 2.4, y + 1.4]], cyl(x - 3.5, x + 3.5, R.steel, TEX.metal));
        line(x - 3, y + 3, x + 3, y + 3, R.steel[5]);
        dot(x, y + 5, R.gold[10], 0.8); dot(x, y - 1.2, R.steel[16], 0.7);
      });
    });
    // またたき
    const k = f % 24;
    fx(() => {
      if (k < 8) spark(38, 36, k < 3 ? 2 : k < 6 ? 4.4 : 2, R.blue[13], R.cream[17]);
      if (k >= 12 && k < 20) spark(13, 16, k < 16 ? 2.4 : 1.2, R.blue[10], R.steel[16]);
      if (k >= 6 && k < 14) spark(56, 17, k < 10 ? 2.4 : 1.2, R.blue[10], R.steel[16]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hamsa_charm_hi;
},
function(){
const khaen_pipes_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const xs = [17, 23, 29, 35, 41, 47];
    still("back", () => {
      // 奥の列
      part(() => {
        xs.forEach((x, i) => {
          const top = 14 + Math.abs(i - 2.5) * 2;
          rect(x + 2, top, 4, 56 - top, cyl(x + 1.5, x + 5.5, R.wood, TEX.vgrain));
          ell(x + 3.5, top, 2, 1, R.wood, null, 0.55, 0.9);
          for (let y = top + 8; y < 55; y += 11) { line(x + 1.8, y, x + 5.2, y, R.wood[2]); line(x + 1.8, y + 0.6, x + 5.2, y + 0.6, R.wood[12]); }
        });
      });
      // 手前の列
      xs.forEach((x, i) => {
        const top = 18 + i * 1.5 + (i % 2);
        part(() => {
          const bamboo = (lx, ly, px, py) => {
            const u = (lx - x + 0.5) / 5;
            return pick(R.gold, 0.9 - Math.abs(u - 0.34) * 1.05 + TEX.vgrain(px, py) * 0.5, px, py);
          };
          rect(x - 1, top, 5, 61 - top - (i % 2), bamboo);
          for (let y = Math.round(top) + 6; y < 58; y += 13) {
            rect(x - 1.2, y + (i % 3), 5.4, 1.2, cyl(x - 1.5, x + 4.5, R.wood));
            line(x - 1, y + (i % 3) + 1.3, x + 3.6, y + (i % 3) + 1.3, R.gold[14]);
          }
          ell(x + 1.5, top, 2.4, 1.3, R.gold, null, 0.6, 0.95);
          ell(x + 1.5, top, 1.3, 0.7, R.wood, null, 0, 0.3);
          line(x, top + 2, x, 57, R.gold[16]);
        });
      });
      // 吹き口の木胴
      part(() => {
        ell(32, 42, 20, 6.5, R.wood, TEX.grain, 0.02, 0.62);
        ell(32, 40, 19, 3.2, R.wood, TEX.grain, 0.4, 0.82);
        curve([[14, 40], [22, 37.6], [32, 37], [42, 37.6]], R.wood[14]);
      });
      part(() => {
        seg(50, 42, 57, 40, 4, 3, R.wood, TEX.grain, 0.1, 0.75);
        ell(57.5, 40, 2.5, 3.3, R.wood, null, 0.35, 0.9);
        ell(58, 40, 1.1, 1.7, R.dark, null, 0, 0.2);
      });
      line(14, 43.6, 50, 43.6, R.wood[1], 2);
      for (const x of [20, 30, 40]) {
        part(() => { rect(x, 37, 2.2, 11, cyl(x - 0.5, x + 2, R.gold, TEX.metal)); line(x, 37.4, x, 47, R.gold[17]); }, false);
      }
    });
    // 指穴の光
    const lit = Math.floor(f / 4) % 6;
    xs.forEach((x, i) => {
      const on = i === lit;
      ell(x + 0.5, 51.5, 1.25, 1.35, on ? R.blue : R.wood, null, on ? 0.8 : 0, on ? 1 : 0.2);
    });
    fx(() => {
      const x = xs[lit];
      line(x - 2, 51.5, x - 1.2, 51.5, R.blue[12], 2); line(x + 2.2, 51.5, x + 3, 51.5, R.blue[12], 2);
      line(x + 0.5, 48.4, x + 0.5, 49.4, R.blue[13], 2); line(x + 0.5, 53.6, x + 0.5, 54.6, R.blue[10], 2);
      // 音の粒
      for (let i = 0; i < 6; i++) {
        const age = (f - i * 4 + 48) % 24;
        if (age > 17) continue;
        const nx = xs[i] + 2 + Math.sin(age * 0.45 + i) * 2;
        const ny = 18 + i * 1.5 - 4 - age * 0.75;
        const m = [R.blue, R.pink, R.gold, R.leaf, R.plum, R.orange][i];
        if (age < 12) {
          ell(nx, ny + 0.6, 1.5, 1.15, m, null, 0.45, 1);
          line(nx + 1.3, ny + 0.4, nx + 1.3, ny - 3, m[10], 2);
          curve([[nx + 1.5, ny - 3], [nx + 2.8, ny - 2.4], [nx + 3, ny - 1.2]], m[12], 2);
        } else {
          mote(nx, ny, 0.9, m[12]);
          line(nx + 1.4, ny - 1.4, nx + 1.6, ny - 1.6, R.cream[17], 2);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return khaen_pipes_hi;
},
function(){
const radiation_apron_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  // 傾けずに一度だけ描いた層を、支点 (34,11) で回して重ねる
  function spin(id, a, fn) {
    let s = cache[id];
    if (!s) {
      xf();
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, false) };
    }
    const ca = Math.cos(a), sa = Math.sin(a), px = sx(34), py = sy(11);
    const x0 = Math.max(2, s.r[0] - 8), y0 = Math.max(2, s.r[1] - 8), x1 = Math.min(W - 3, s.r[2] + 8), y1 = Math.min(W - 3, s.r[3] + 8);
    pool.fill(0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = Math.round(px + (x - px) * ca + (y - py) * sa), v = Math.round(py - (x - px) * sa + (y - py) * ca);
        if (u >= 0 && v >= 0 && u < W && v < W) pool[y * W + x] = s.buf[v * W + u];
      }
    }
    comp(g, pool, x0, y0, x1, y1);
    xf(a, 34, 11);
  }
  function scene(f, t) {
    const a = 0.055 * Math.sin(t);
    // フック（固定）
    part(() => {
      tube([[34, 11], [34, 7], [37, 5], [40, 7], [39, 9]], 1.3, 1.2, R.steel, TEX.metal, 0.2, 1);
    });
    // ハンガー
    spin("top", a, () => part(() => {
      seg(34, 11, 16, 20, 1.8, 1.8, R.wood, TEX.grain, 0.3, 1); seg(34, 11, 52, 20, 1.8, 1.8, R.wood, TEX.grain, 0.2, 0.85);
      seg(16, 20, 52, 20, 1.1, 1.1, R.steel, TEX.metal);
      line(18, 18, 33, 10.6, R.wood[15]);
      dot(34, 11.6, R.gold[12], 1);
    }));
    // 肩ひもと本体
    const lead = (lx, ly, x, y) => {
      const u = (lx - 13) / 42;
      const v = 0.74 - Math.abs(u - 0.34) * 0.62 - (ly - 16) * 0.0035 + Math.sin(lx * 0.34 + Math.sin(ly * 0.11) * 1.4) * 0.055 + TEX.cloth(x, y) * 0.7;
      return pick(R.teal, v, x, y);
    };
    spin("body", a, () => {
    part(() => {
      poly([[16, 17], [25, 16], [27, 24], [34, 28], [41, 24], [43, 16], [52, 17], [50, 29], [55, 33], [53.6, 47], [52, 61], [34, 63], [16, 61], [14.4, 47], [13, 33], [18, 29]], lead);
    });
    // 縁の折り返し
    curve([[16, 61], [34, 63], [52, 61]], R.teal[3], 3);
    curve([[18.4, 17.4], [20, 28], [15, 33.6]], R.teal[12]);
    });
    // 縫い目
    const stitch = (x0, y0, x1, y1) => {
      const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 1.6);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        const d = Math.abs(x + y * 0.6 - (10 + f * 2.2));
        const x2 = x + (x1 - x0) / n * 0.55, y2 = y + (y1 - y0) / n * 0.55;
        line(x, y, x2, y2, d < 4 ? R.cream[17] : d < 7 ? R.teal[16] : R.teal[13], d < 4 ? 2 : 1);
      }
    };
    stitch(17, 34, 19, 58); stitch(51, 34, 49, 58); stitch(19, 58, 34, 60); stitch(34, 60, 49, 58);
    stitch(21, 19, 22, 30); stitch(47, 19, 46, 30);
    line(34, 30, 34, 61, R.teal[2], 2); line(35, 30, 35, 61, R.teal[11]);
    // 腰ベルト
    spin("front", a, () => {
    part(() => {
      rect(14, 41, 40, 6, vg(41, 47, R.teal, TEX.cloth, 0.66, 0.24));
      line(14, 41, 53.4, 41, R.teal[13]);
      line(15, 45.6, 53, 45.6, R.teal[9]);
    });
    part(() => { rect(29, 40, 10, 8, cyl(29, 38, R.steel, TEX.metal)); rect(31, 42, 6, 4, tone(R.dark, 0.4)); rect(33, 42, 2, 4, cyl(32.5, 35, R.steel)); });
    // ポケット
    curve([[20, 50], [20, 56], [30, 56.6], [30, 50]], R.teal[3], 2);
    line(20, 50, 30, 50, R.teal[2], 2); line(20, 51, 30, 51, R.teal[13]);
    // 首当て
    part(() => {
      poly([[24, 22], [29, 19], [31, 20], [34, 24], [37, 20], [39, 19], [44, 22], [42, 30], [38, 33], [34, 34], [30, 33], [26, 30]], cyl(23, 45, R.teal, TEX.cloth));
    });
    curve([[27, 24], [30, 27], [34, 29.4]], R.teal[16]); curve([[34, 29.4], [38, 27], [41, 24]], R.teal[12]); line(34, 29.4, 34, 33, R.teal[5], 2);
    for (const [x, y] of [[26.4, 29], [41.6, 29]]) dot(x, y, R.steel[13], 0.8);
    });
    fx(() => {
      if (f % 24 < 8) { xf(a, 34, 11); spark(20, 36, f % 24 < 4 ? 2.6 : 1.4, R.teal[14], R.cream[17]); }
      xf();
      if (Math.abs(Math.sin(t)) > 0.8) {
        const s = Math.sin(t) > 0 ? 1 : -1;
        curve([[34 + s * 25.6, 40], [34 + s * 27, 43.6], [34 + s * 25.6, 47]], R.steel[9], 2);
        curve([[34 + s * 28, 41.6], [34 + s * 29, 43.6], [34 + s * 28, 45.6]], R.steel[11], 2);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return radiation_apron_hi;
},
function(){
const parchment_roll_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 0:巻いた状態 1:広がった状態
    let u = 0;
    if (f >= 8 && f < 20) u = (f - 8) / 12;
    else if (f >= 20 && f < 32) u = 1;
    else if (f >= 32 && f < 44) u = 1 - (f - 32) / 12;
    u = u * u * (3 - 2 * u);
    const top = 16;
    // 皮紙の質感：しみと繊維
    const skin = (base) => (lx, ly, x, y) => {
      const stain = nz((x >> 2) + 17, (y >> 2) + 90);
      const v = base(lx, ly) + TEX.paper(x, y) * 0.8 + (stain > 0.18 ? -0.1 : 0);
      return pick(R.gold, v, x, y);
    };
    const parch = (base) => (lx, ly, x, y) => {
      const c = skin(base)(lx, ly, x, y), d = pick(R.wood, base(lx, ly) + TEX.paper(x, y) * 0.8, x, y);
      return rgbp(((c & 255) + (d & 255)) >> 1, (((c >> 8) & 255) + ((d >> 8) & 255)) >> 1, (((c >> 16) & 255) + ((d >> 16) & 255)) >> 1);
    };
    // 広がる紙端
    const h = Math.round(u * 20);
    if (h > 0) {
      part(() => {
        const edge = [];
        for (let x = 12; x <= 50; x += 2) edge.push([x, top + 20 + h + Math.sin(x * 0.55 + t) * 1.5]);
        poly([[12, top + 14], [50, top + 14], ...edge.reverse()], parch((lx, ly) => (ly > top + 20 + h - 4 ? 0.72 : 0.9) - (lx < 16 || lx > 46 ? 0.14 : 0)));
        for (let y = top + 26; y < top + 17 + h; y += 4) {
          for (let x = 17; x < 42; x += 7) line(x + (y % 3), y, x + 4 + (y % 3), y, R.wood[9]);
        }
      });
      // くるりと巻く端
      part(() => {
        const y = top + 20 + h;
        seg(13, y, 49, y, 2.8, 2.8, parch((lx, ly) => 0.92 - Math.abs(ly - y + 1) * 0.14));
        ell(50, y, 2.7, 2.9, parch(() => 0.62));
        curve([[50, y - 1.4], [51.4, y], [50, y + 1.4], [49, y], [50, y - 0.4]], R.wood[5]);
      });
    }
    // 巻きの本体
    part(() => {
      const round = (lx, ly) => 0.96 - Math.abs((ly - top) / 22 - 0.3) * 0.9;
      rect(12, top, 39, 22, parch(round));
      ell(12, top + 10.5, 3.5, 11, parch((lx, ly) => round(lx, ly) - 0.08));
      for (let x = 16; x < 48; x += 7) { dot(x, top + 5 + (x % 3), R.wood[8], 0.5); dot(x + 3, top + 15, R.wood[7], 0.4); dot(x + 1, top + 10, R.wood[11], 0.7); }
      curve([[14, top + 17.6], [30, top + 18.4], [46, top + 17.8]], R.wood[6], 2);
      curve([[13, top + 2.6], [28, top + 2], [47, top + 2.6]], R.gold[17], 2);
      curve([[10, top + 4], [9.6, top + 10], [10.4, top + 17]], R.wood[7]);
    });
    // 右端の渦
    part(() => {
      ell(51, top + 10.5, 7.5, 11.2, parch((lx) => 0.8 - (lx - 44) * 0.012));
      const p = [];
      for (let i = 0; i <= 50; i++) {
        const an = i * 0.3, r = i / 50;
        p.push([51 + Math.cos(an) * r * 6, top + 10.5 + Math.sin(an) * r * 9.2]);
      }
      curve(p, R.wood[4], 2);
      curve(p.map(q => [q[0] - 0.7, q[1] - 0.7]), R.gold[15]);
    });
    // 波打つ端
    for (let y = top + 1; y < top + 21; y += 4) { line(8.8, y, 10, y + 1.4, R.wood[6], 2); }
    // 革紐
    if (u < 0.15) {
      part(() => {
        rect(27, top - 1, 6, 24, cyl(26.5, 32.5, R.wood, TEX.stone));
        line(27, top + 3, 32.4, top + 3, R.wood[12]);
        for (let y = top; y < top + 22; y += 2) line(28, y, 28, y + 0.8, R.wood[14]);
      });
      part(() => {
        seg(30, top + 10, 24, top + 5, 2, 1, R.wood, TEX.stone, 0.25, 0.85); seg(30, top + 10, 36, top + 6, 2, 1, R.wood, TEX.stone, 0.2, 0.8);
        tube([[30, top + 11], [27.6, top + 19], [26, top + 27]], 1.4, 1, R.wood, null, 0.1, 0.65);
        tube([[30, top + 11], [33.4, top + 20], [35, top + 28]], 1.4, 1, R.wood, null, 0.2, 0.8);
        ell(30, top + 10.5, 3.1, 2.7, R.wood, TEX.stone, 0.2, 0.95);
        line(28.4, top + 9.4, 31.6, top + 11.6, R.wood[3], 2);
      });
    } else {
      part(() => {
        const drop = Math.round(u * 20);
        seg(29, top - 2, 24 - u * 6, top - 6 + drop * 0.1, 1.6, 1.4, R.wood, TEX.stone, 0.3, 0.9);
        seg(24 - u * 6, top - 6 + drop * 0.1, 10, top - 4 + drop * 1.6, 1.4, 0.9, R.wood, TEX.stone, 0.25, 0.85);
        seg(31, top - 1, 40 + u * 8, top - 6 + drop * 0.2, 1.6, 1.2, R.wood, TEX.stone, 0.15, 0.7);
        seg(40 + u * 8, top - 6 + drop * 0.2, 59, top - 2 + drop * 1.7, 1.2, 0.9, R.wood, TEX.stone, 0.15, 0.7);
      });
    }
    fx(() => {
      if (f < 8) spark(20, top + 5, f < 4 ? 2.6 : 1.4, R.gold[14], R.cream[17]);
      if (f >= 22 && f < 30) spark(44, top + 30, f < 26 ? 2.6 : 1.4, R.gold[14], R.cream[17]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return parchment_roll_hi;
},
function(){
const ice_resurfacer_hi = (() => {
  const SIZE = 72, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const x = Math.round(Math.sin(t) * 3);
    const b = f % 12 < 6 ? 0 : 1;
    // 氷面
    still("ice", () => {
      part(() => {
        poly([[8, 48], [60, 48], [65, 62], [3, 62]], (lx, ly, px, py) => pick(R.blue, 0.96 - (ly - 48) * 0.012 + nz(px >> 3, py) * 0.14, px, py));
        for (const [a, y, n] of [[10, 59, 14], [46, 61, 14], [30, 57, 9], [18, 61, 8], [52, 55, 7]]) line(a, y, a + n, y - 0.4, R.blue[12]);
        curve([[12, 55], [20, 53.6], [34, 54]], R.blue[17]);
      }, false);
    });
    // 濡れた帯
    poly([[2, 52], [22 + x, 50], [22 + x, 59], [2, 59]], (lx, ly, px, py) => pick(R.blue, 0.72 - (ly - 50) * 0.036 + nz(px >> 3, py * 2) * 0.2, px, py));
    line(2, 52, 16 + x, 51, R.blue[16], 2);
    for (let i = 0; i < 6; i++) {
      const px = 2 + ((i * 3.4 - f * 0.5) % 16 + 16) % 16, y = 53 + (i % 3) * 2;
      line(px, y, px + 2 + i % 2, y, R.cream[17], i % 3 === 0 ? 2 : 1);
    }
    // 整氷装置
    part(() => {
      rect(14 + x, 46, 8, 9, cyl(13.5 + x, 21.5 + x, R.steel, TEX.metal));
      rect(13 + x, 54, 10, 3, tone(R.dark, 0.34, TEX.cloth));
      line(13 + x, 54, 22.4 + x, 54, R.dark[13]);
    });
    for (const [a, c] of [[14, R.cream[17]], [16, R.blue[14]], [18, R.blue[15]], [20, R.cream[16]], [22, R.blue[14]]]) line(a + x, 57, a + x - 0.4, 58.4 + ((a + f) % 3) * 0.3, c);
    // 車体
    part(() => {
      const hull = vg(23, 51, R.cream, TEX.soft, 0.98, 0.58);
      poly([[17 + x, 29 + b], [38 + x, 29 + b], [41 + x, 23 + b], [56 + x, 23 + b], [61 + x, 32 + b], [61 + x, 51], [17 + x, 51]], hull);
      rect(17 + x, 39 + b, 45, 6, vg(39, 45, R.blue, TEX.soft, 0.75, 0.32));
      line(17 + x, 39 + b, 61.4 + x, 39 + b, R.blue[14]);
      rect(17 + x, 45 + b, 45, 1.2, tone(R.gold, 0.68));
      rect(17 + x, 48, 45, 4, vg(48, 52, R.steel, TEX.metal, 0.45, 0.18));
      line(17 + x, 48, 61 + x, 48, R.steel[14]);
      line(38 + x, 30 + b, 38 + x, 38 + b, R.cream[7]);
      curve([[24 + x, 41 + b], [27 + x, 43.6 + b], [33 + x, 41.6 + b], [40 + x, 43 + b]], R.cream[16], 2);
      for (let a = 20; a < 60; a += 6) dot(a + x, 50, R.steel[13], 0.55);
    });
    // 氷を受けるタンク
    part(() => {
      rect(42 + x, 25 + b, 13, 12, vg(25, 37, R.cream, TEX.speck, 0.82, 0.55));
      rect(43 + x, 26 + b, 11, 2, tone(R.cream, 1));
      line(42 + x, 36 + b, 54.4 + x, 36 + b, R.cream[5]);
      for (const y of [31, 34]) { line(45 + x, y + b, 52 + x, y + b, R.steel[7], 2); line(45 + x, y + 0.8 + b, 52 + x, y + 0.8 + b, R.cream[17]); }
    });
    ell(58.4 + x, 36 + b, 0.9, 0.9, R.gold, null, 0.65, 1);
    part(() => { rect(59 + x, 40 + b, 2, 3, R.gold); });
    for (const y of [33, 36]) { line(20 + x, y + b, 34 + x, y + b, R.steel[10]); line(20 + x, y + 0.7 + b, 34 + x, y + 0.7 + b, R.cream[17]); }
    // 運転手
    part(() => {
      rect(22 + x, 20 + b, 9, 10, cyl(21.5 + x, 30.5 + x, R.red, TEX.cloth));
      line(26 + x, 21 + b, 26 + x, 28 + b, R.cream[14]);
    });
    part(() => {
      ell(27 + x, 16 + b, 5, 5, R.skin, null, 0.25, 0.98);
      curve([[23 + x, 15 + b], [23.6 + x, 19 + b]], R.wood[5], 3);
      ell(29.4 + x, 16.4 + b, 0.7, 1.1, R.dark, null, 0, 0.3);
      curve([[29 + x, 19 + b], [30.4 + x, 19.2 + b], [31.4 + x, 18.4 + b]], R.skin[3]);
      ell(27.6 + x, 18.2 + b, 1.1, 0.7, R.pink, null, 0.55, 0.8);
    });
    part(() => {
      ell(26 + x, 13 + b, 5.6, 3.6, R.blue, TEX.cloth, 0.2, 0.85);
      rect(28 + x, 13 + b, 6, 2, vg(13, 15, R.blue, null, 0.45, 0.15));
      dot(27 + x, 11.6 + b, R.gold[13], 0.7);
    });
    part(() => {
      rect(18 + x, 22 + b, 4, 8, cyl(17.5 + x, 21.5 + x, R.dark, TEX.cloth));
      seg(29 + x, 24 + b, 35 + x, 25 + b, 1.7, 1.4, R.red, TEX.cloth, 0.3, 0.9);
      line(36 + x, 24 + b, 36 + x, 29 + b, R.steel[4], 2);
      ell(36 + x, 24 + b, 2.1, 2.1, R.dark, null, 0.2, 0.9); ell(36 + x, 24 + b, 0.9, 0.9, R.steel);
      dot(35 + x, 25 + b, R.skin[12], 1);
    });
    // 車輪
    for (const wx of [28, 51]) {
      part(() => {
        ell(wx + x, 51, 7, 7, R.dark, TEX.stone, 0.1, 0.75);
        ell(wx + x, 51, 3.8, 3.8, R.steel, TEX.metal);
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16 + f * TAU / 48;
          line(wx + x + Math.cos(a) * 5.6, 51 + Math.sin(a) * 5.6, wx + x + Math.cos(a) * 6.6, 51 + Math.sin(a) * 6.6, R.dark[1], 2);
        }
      });
      const a = f * TAU / 12;
      for (let i = 0; i < 4; i++) {
        const c = Math.cos(a + i * TAU / 4), s = Math.sin(a + i * TAU / 4);
        dot(wx + x + c * 2.3, 51 + s * 2.3, R.steel[3], 0.6);
      }
      dot(wx + x, 51, R.steel[14], 0.8);
    }
    // 回る黄色い灯
    const k = Math.floor(f / 3) % 4;
    part(() => {
      rect(46 + x, 21 + b, 7, 2, tone(R.dark, 0.5, TEX.metal));
      ell(49 + x, 19 + b, 3, 3.4, R.gold, null, 0.35, 0.95);
      rect(47 + x + [0, 2, 4, 2][k], 18 + b, 1.1, 3, tone(R.gold, k === 2 ? 0.3 : 1));
    });
    fx(() => {
      if (k === 0 || k === 2) {
        const s = k === 0 ? -1 : 1;
        for (const dy of [-1.8, 0, 1.8]) line(49 + x + s * 5, 19 + b + dy * 0.6, 49 + x + s * 8.6, 19 + b + dy, R.gold[12], dy ? 1 : 2);
      } else {
        line(49 + x, 12 + b, 49 + x, 14 + b, R.gold[13], 2);
        line(44 + x, 14 + b, 45.4 + x, 15.4 + b, R.gold[11], 2); line(54 + x, 14 + b, 52.6 + x, 15.4 + b, R.gold[11], 2);
      }
      spark(6, 55, f % 16 < 4 ? 1.8 : 0, R.blue[14], R.cream[17]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ice_resurfacer_hi;
},
function(){
const hanging_temple_hi = (() => {
  const SIZE = 76, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    still("cliff", () => {
      // 切り立つ岩壁
      part(() => {
        poly([[5, 9], [14, 5], [22, 8], [34, 5], [39, 12], [36, 16], [33, 19], [37, 30], [34, 35], [31, 40], [35, 50], [32, 54], [29, 58], [33, 66], [5, 66]], (lx, ly, x, y) => {
          const s = (lx * 1.3 + Math.sin(ly * 0.25) * 4 + nz(x >> 2, y >> 3) * 5 + 40) % 9;
          const ledge = (ly + nz(x >> 3, y >> 2) * 9 + 90) % 13;
          const v = 0.54 + (s < 2 ? -0.13 : s < 3.4 ? 0.09 : 0) + (ledge < 1.2 ? -0.16 : ledge < 2.6 ? 0.12 : 0) + nz(x, y) * 0.18 - (ly - 30) * 0.003 - (lx - 18) * 0.004;
          const a = pick(R.wood, v, x, y), c = pick(R.steel, v, x, y);
          return rgbp(((a & 255) + (c & 255)) >> 1, (((a >> 8) & 255) + ((c >> 8) & 255)) >> 1, (((a >> 16) & 255) + ((c >> 16) & 255)) >> 1);
        });
        for (const p of [[[12, 8], [11, 18], [10, 30], [13, 38], [13, 46]], [[22, 12], [20, 18], [19, 24]], [[24, 46], [22, 54], [20, 64]], [[8, 40], [8, 58]]]) curve(p, R.dark[3], 2);
        for (const p of [[[30, 9], [27, 18]], [[29, 42], [27, 52]], [[16, 50], [15, 62]], [[18, 14], [16, 24]]]) curve(p, R.cream[5]);
      });
      part(() => {
        for (const [cx, cy, rx, ry] of [[11, 7, 6, 3], [30, 6, 5, 2.5], [34, 39, 3.6, 2.6]]) {
          ell(cx, cy, rx, ry, R.leaf, TEX.speck, 0.15, 0.95);
          ell(cx - rx * 0.5, cy + ry * 0.4, rx * 0.5, ry * 0.7, R.leaf, TEX.speck, 0.1, 0.8);
          ell(cx + rx * 0.45, cy + ry * 0.2, rx * 0.55, ry * 0.75, R.leaf, TEX.speck, 0.1, 0.85);
        }
        curve([[11, 9], [12.6, 13], [11.6, 16]], R.leaf[8]); curve([[33, 41], [35, 45], [34, 48]], R.leaf[7]);
      });
      // 支える細い柱
      part(() => {
        for (const x of [38, 48, 58]) rect(x, 43, 2, 20 - (x - 38) * 0.3, cyl(x - 0.5, x + 1.5, R.red, TEX.vgrain));
        seg(48, 50, 30, 58, 0.8, 0.8, R.red, null, 0.15, 0.7); seg(58, 49, 35, 49, 0.8, 0.8, R.red, null, 0.1, 0.55);
      });
      // 回廊と楼閣
      const floor = (x0, x1, y) => {
        part(() => {
          rect(x0, y, x1 - x0, 9, vg(y, y + 9, R.red, TEX.soft, 0.68, 0.45));
          for (let x = x0 + 2; x < x1 - 3; x += 6) {
            rect(x, y + 1, 4, 6, tone(R.wood, 0.1));
            rect(x + 0.6, y + 1.8, 2.8, 4.6, vg(y + 1.8, y + 6.4, R.gold, null, 0.85, 0.45));
            line(x + 1.6, y + 1.8, x + 1.6, y + 6, R.wood[5]); line(x + 0.6, y + 3.6, x + 3, y + 3.6, R.wood[5]);
          }
          for (let x = x0 + 1; x < x1; x += 6) rect(x, y, 1.2, 9, cyl(x - 0.5, x + 0.9, R.red));
          rect(x0 - 2, y + 7, x1 - x0 + 4, 1, tone(R.red, 0.72));
          for (let x = x0 - 1.4; x < x1 + 1.6; x += 2) line(x, y + 7.6, x, y + 8.8, R.red[12]);
          rect(x0 - 2, y + 9, x1 - x0 + 4, 2, vg(y + 9, y + 11, R.red, TEX.grain, 0.42, 0.1));
          line(x0 - 2, y + 9, x1 + 1.4, y + 9, R.red[13]);
        });
      };
      const roof = (x0, x1, y) => {
        part(() => {
          poly([[x0 - 6, y + 6], [x0 - 4, y + 4], [x0 + 3, y], [x1 - 3, y], [x1 + 4, y + 4], [x1 + 6, y + 6], [x1, y + 7], [x0, y + 7]], (lx, ly, x, y2) => {
            const u = (lx + 90) % 3;
            return pick(R.teal, (u < 1 ? 0.62 : u < 2 ? 0.42 : 0.2) - (ly - y) * 0.022 + nz(x, y2) * 0.1, x, y2);
          });
          for (let x = x0 - 2; x < x1 + 2; x += 1.5) dot(x, y + 6.3, R.teal[12], 0.42);
          line(x0 + 2.6, y, x1 - 2.6, y, R.gold[13], 2); line(x0 + 3, y + 1, x1 - 3, y + 1, R.gold[5]);
          curve([[x0 - 6, y + 3.4], [x0 - 4, y + 3.8], [x0 + 2.6, y]], R.gold[12], 2);
          curve([[x1 + 6, y + 3.4], [x1 + 4, y + 3.8], [x1 - 2.6, y]], R.gold[11], 2);
          rect(x0 - 1, y + 7, x1 - x0 + 2, 0.9, tone(R.gold, 0.45));
        });
      };
      floor(30, 62, 35);
      floor(35, 55, 18);
      roof(31, 61, 27);
      roof(37, 53, 11);
      part(() => { rect(44, 8, 2, 3, cyl(43.5, 45.5, R.gold)); ell(45, 7, 2.1, 2.1, R.gold, TEX.metal); line(45, 3.8, 45, 5, R.gold[10], 2); });
      part(() => { rect(29, 45, 35, 2, vg(45, 47, R.wood, TEX.grain, 0.75, 0.35)); line(29, 45, 63.4, 45, R.wood[14]); });
    });
    // 軒の鈴
    [[25, 34], [66, 34], [31, 18], [59, 18]].forEach((q, i) => {
      const s = Math.round(Math.sin(t * 2 + i * 1.6) * 1.6);
      line(q[0], q[1], q[0] + s, q[1] + 3, R.gold[5]);
      part(() => {
        const x = q[0] + s, y = q[1] + 3;
        poly([[x - 0.9, y - 0.4], [x + 0.9, y - 0.4], [x + 1.9, y + 2.8], [x - 1.9, y + 2.8]], cyl(x - 1.8, x + 1.8, R.gold, TEX.metal));
        dot(x, y + 3.3, R.gold[5], 0.6);
      });
      if (Math.abs(s) === 2) fx(() => spark(q[0] + s * 2, q[1] + 5, 1.4, R.gold[12], R.gold[17]));
    });
    // 下を流れる雲
    const a = (f / 48) * 64;
    for (const q of [[0, 56, 8], [32, 58, 9], [16, 63, 7], [48, 64, 6]]) {
      const x = ((q[0] + a) % 64) + 4;
      const w = q[2] * Math.min(1, Math.min(x - 4, 68 - x) / 11);
      if (w <= 1.5) continue;
      part(() => {
        const puff = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, R.cream, TEX.soft, 0.55, 1);
        puff(x - w * 0.6, q[1] + 1, w * 0.6, 2.4);
        puff(x, q[1], w, 3);
        puff(x + w * 0.5, q[1] - 1.5, w * 0.55, 3);
        curve([[x - w * 0.5, q[1] + 1.4], [x, q[1] + 2], [x + w * 0.5, q[1] + 1]], R.blue[12]);
      });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hanging_temple_hi;
},
function(){
const water_displacement_hi = (() => {
  const SIZE = 72, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    still("tank", () => {
      // 水槽
      part(() => {
        rect(12, 32, 49, 28, tone(R.blue, 0.82, TEX.soft));
        rect(14, 36, 45, 22, (lx, ly, x, y) => pick(R.blue, 0.76 - (ly - 36) * 0.014 + nz(x >> 3, y >> 1) * 0.1, x, y));
        rect(10, 29, 53, 3, vg(29, 32, R.steel, TEX.metal, 1, 0.65));
        rect(12, 58, 49, 3, vg(58, 61, R.steel, TEX.metal, 0.8, 0.4));
        line(13, 33, 13, 57, R.blue[17], 2); line(59.6, 33, 59.6, 57, R.blue[7]);
      });
      part(() => { rect(8, 61, 57, 3, vg(61, 64, R.wood, TEX.grain, 0.7, 0.3)); line(8, 61, 64.4, 61, R.wood[14]); });
    });
    // 水面の波
    const wave = [], wave2 = [];
    for (let x = 14; x <= 58; x += 1) {
      const y = 36 + Math.sin(x * 0.5 + t * 2) * 0.7;
      wave.push([x, y]); wave2.push([x, y - 1]);
    }
    curve(wave, R.blue[15], 2);
    curve(wave2, R.blue[17]);
    // 気体の量
    const u = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const level = Math.round(14 + u * 26);
    // 伏せた瓶
    part(() => {
      const glass = tone(R.blue, 0.68);
      ell(38, 14, 11, 7, glass);
      rect(27, 14, 23, 31, glass);
      poly([[27, 45], [50, 45], [43, 50], [34, 50]], glass);
      rect(34, 49, 9, 5, glass);
    });
    const inside = (lx, ly, x, y) => {
      const edge = Math.abs(lx - 38) / 9.6;
      if (ly <= level) return pick(R.blue, 0.97 - edge * edge * 0.3 - (lx > 42 ? 0.06 : 0), x, y);
      return pick(R.blue, 0.67 - edge * edge * 0.22 - (lx - 38) * 0.008 - (ly - level) * 0.003 + nz(x >> 2, y >> 1) * 0.08, x, y);
    };
    ell(38, 14.5, 9.6, 5.9, inside);
    rect(29, 14, 19, 31, inside);
    poly([[29, 45], [48, 45], [42, 49], [35, 49]], inside);
    rect(36, 49, 5, 5, inside);
    // 水面
    const surf = [];
    for (let x = 29; x <= 47; x++) surf.push([x, level + Math.sin(x * 0.7 + t * 4) * 0.7]);
    curve(surf, R.cream[17], 2);
    curve(surf.map(p => [p[0], p[1] + 1.2]), R.blue[6]);
    line(29.8, 17, 29.8, 40, R.cream[17], 2); curve([[30.6, 13.4], [32, 11.4], [34, 10.4]], R.cream[17], 2); line(46.4, 18, 46.4, 30, R.blue[16]);
    line(31.4, 22, 31.4, 28, R.blue[16]);
    // 目盛りと瓶の口
    for (let y = 18; y <= 42; y += 4) line(44, y, y % 8 === 2 ? 47.6 : 46.4, y, R.blue[3]);
    rect(33.6, 52.4, 10, 2, cyl(33, 43.5, R.blue));
    // ゴム管
    part(() => {
      const pts = [[6, 14], [7, 19], [8, 24], [10.4, 35], [13, 45], [15.4, 50], [18, 53], [22, 55.2], [27, 56], [35, 56], [37.4, 54.8], [38, 50]];
      tube(pts, 2.1, 2.1, R.orange, TEX.soft, 0.2, 1);
      curve(pts.slice(0, 10).map(p => [p[0] - 0.8, p[1] - 0.9]), R.orange[15]);
      for (const [x, y] of [[9, 29], [11.6, 40], [31, 56]]) line(x - 1.4, y + 0.4, x + 1.4, y - 0.4, R.orange[4]);
    });
    part(() => { rect(4, 9, 6, 6, cyl(3.5, 9.5, R.wood, TEX.vgrain)); line(4, 9, 9.4, 9, R.wood[14]); line(4, 13, 9.4, 13, R.wood[3]); });
    // 泡
    if (f < 42) {
      for (let i = 0; i < 4; i++) {
        const age = (f + i * 3) % 12;
        const y = 49 - age * (49 - level) / 12;
        const x = 38 + Math.round(Math.sin(age * 0.9 + i * 2) * 3.5);
        const r = 1.3 + (i % 2) * 0.6;
        ell(x, y, r + 0.6, r + 0.6, tone(R.blue, 0.96));
        ell(x + 0.3, y + 0.3, r, r, R.blue, null, 0.45, 0.82);
        dot(x - r * 0.45, y - r * 0.45, R.cream[17], 0.4);
      }
    }
    // 水槽の反射
    line(16, 40, 16, 54, R.blue[15], 2); line(18.4, 40, 18.4, 46, R.blue[14]); line(56, 42, 56, 55, R.blue[11], 2);
    fx(() => { if (level > 20) spark(42, 16, f % 16 < 4 ? 2.4 : 0, R.blue[12], R.cream[17]); });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return water_displacement_hi;
},
function(){
const bingata_dress_hi = (() => {
  const SIZE = 72, PX = 2, PY = 2;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const s = Math.sin(t) * 2.5;
    const yellow = (lx, ly, x, y) => {
      const fold = Math.sin((lx + s * 0.4) * 0.55 + Math.sin(ly * 0.13) * 0.8);
      return pick(R.gold, 0.66 + fold * 0.14 - (ly - 30) * 0.0025 + TEX.cloth(x, y) * 0.5, x, y);
    };
    const flower = (x, y) => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.8, 1.8, R.red, null, 0.3, 0.9);
        line(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4, x + Math.cos(a) * 3, y + Math.sin(a) * 3, R.pink[13]);
      }
      ell(x, y, 1.3, 1.3, R.gold, null, 0.7, 1);
      dot(x, y, R.orange[8], 0.5);
      ell(x + 3.4, y + 2.4, 1.5, 0.8, R.leaf, null, 0.4, 0.8);
    };
    const water = (x, y) => {
      curve([[x - 4, y], [x - 2, y - 2], [x - 0.5, y - 2.4], [x + 1, y - 2], [x + 3, y]], R.blue[5], 2);
      curve([[x - 2.2, y + 0.2], [x - 0.6, y - 0.8], [x + 1, y + 0.2]], R.blue[9], 2);
      curve([[x - 1, y + 2], [x + 1.6, y + 1.2], [x + 4, y + 2]], R.blue[9], 2);
      dot(x + 4.2, y + 0.6, R.blue[13], 0.6); dot(x - 3.4, y + 1.8, R.cream[17], 0.45);
    };
    // 身頃
    part(() => {
      poly([[24, 26], [44, 26], [48 + s * 0.5, 62], [34 + s * 0.4, 64], [20 + s * 0.5, 62]], yellow);
      curve([[29, 44], [28 + s * 0.3, 53], [27 + s * 0.5, 62]], R.gold[5]);
      curve([[39, 44], [40 + s * 0.3, 53], [42 + s * 0.5, 62]], R.gold[6]);
      curve([[20 + s * 0.5, 60.6], [34 + s * 0.4, 62.4], [48 + s * 0.5, 60.6]], R.red[9], 3);
    });
    flower(28, 45); flower(41 + Math.round(s * 0.3), 56); water(39, 40); water(28 + Math.round(s * 0.3), 57);
    // 袖
    const up = Math.round(s), sw = Math.round(s * 0.5);
    part(() => {
      poly([[26, 26], [6, 28 - up], [5, 45 - up + sw], [11, 46.6 - up], [17, 47 - up], [23, 38]], yellow);
      curve([[23, 30], [15, 33 - up], [11, 40 - up]], R.gold[5]);
    });
    part(() => {
      poly([[42, 26], [62, 28 + up], [63, 45 + up - sw], [57, 46.6 + up], [51, 47 + up], [45, 38]], yellow);
      curve([[45, 30], [53, 33 + up], [57, 40 + up]], R.gold[5]);
    });
    flower(14, 35 - up); water(13, 43 - up); flower(54, 37 + up); water(53, 30 + up);
    curve([[5.6, 43.4 - up], [11, 45 - up], [16.4, 45.6 - up]], R.red[10], 3); curve([[51.6, 45.6 + up], [57, 45 + up], [62.4, 43.4 + up]], R.red[10], 3);
    // 襟と帯
    part(() => {
      poly([[28, 25], [32, 25], [38, 40], [35, 43]], R.red, TEX.cloth);
      poly([[36, 25], [40, 25], [34, 37], [32, 33]], R.red, TEX.cloth);
    });
    line(29, 26, 35.4, 41, R.cream[16], 2);
    part(() => {
      rect(23, 48, 23, 4, vg(48, 52, R.blue, TEX.cloth, 0.6, 0.2));
      line(24, 50, 44, 50, R.gold[13], 2);
      for (let x = 25; x < 44; x += 3) dot(x, 50, R.red[10], 0.45);
    });
    // 花笠
    const hb = Math.sin(t * 2) > 0.5 ? 1 : 0;
    part(() => {
      for (let k = -3; k <= 3; k++) {
        part(() => {
          poly([[34 + k * 4 - 4, 19 + hb], [34 + k * 6.6, 9 + Math.abs(k) * 2.4 + hb], [34 + k * 4 + 4, 19 + hb]], R.red, TEX.soft);
          line(34 + k * 4, 18 + hb, 34 + k * 6.2, 11 + Math.abs(k) * 2.3 + hb, R.red[k % 2 ? 4 : 13]);
        });
      }
      ell(34, 18 + hb, 17, 6, R.red, TEX.cloth, 0.2, 0.82);
    });
    for (let k = -3; k <= 3; k++) { dot(34 + k * 5.6, 12 + Math.abs(k) * 2.2 + hb, R.gold[13], 0.8); }
    part(() => {
      ell(34, 14 + hb, 9, 6, R.red, TEX.soft, 0.25, 0.95);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        ell(34 + Math.cos(a) * 3.4, 12 + hb + Math.sin(a) * 2.4, 1.7, 1.4, R.pink, null, 0.45, 1);
      }
      ell(34, 12 + hb, 2, 1.6, R.gold, null, 0.65, 1);
    });
    curve([[23, 20 + hb], [28, 18 + hb], [33, 21 + hb], [39, 18 + hb], [45, 20 + hb]], R.blue[11], 2);
    curve([[27, 22 + hb], [26.4, 26 + hb], [25, 29 + hb]], R.red[9], 2); curve([[41, 22 + hb], [41.6, 26 + hb], [43, 29 + hb]], R.red[9], 2);
    dot(25, 29.6 + hb, R.gold[13], 0.8); dot(43, 29.6 + hb, R.gold[13], 0.8);
    // 舞い散る花びら
    fx(() => {
      for (let i = 0; i < 4; i++) {
        const p = (f + i * 12) % 48;
        const x = [7, 61, 11, 57][i] + Math.sin(p * 0.3 + i) * 3;
        const y = [8, 6, 50, 52][i] + p * 0.25;
        const a = p * 0.26 + i;
        seg(x - Math.cos(a), y - Math.sin(a), x + Math.cos(a), y + Math.sin(a), 0.9, 0.5, R.pink, null, 0.45, 1);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bingata_dress_hi;
},
function(){
const achilles_tendon_hi = (() => {
  const SIZE = 68, PX = 0, PY = 0;
  const W = 164, N = 48, TAU = Math.PI * 2, Z = W / SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(W * W), pool = new Uint32Array(W * W);
  let g = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, FADE = 0;
  const fxq = [], cache = {};
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

  // 色の道具（画素は ABGR の 32bit 値で扱う）
  const rgbp = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgbp(n >> 16, (n >> 8) & 255, n & 255); };
  const shade = (c, k) => rgbp(Math.min(255, (c & 255) * k) | 0, Math.min(255, ((c >> 8) & 255) * k) | 0, Math.min(255, ((c >> 16) & 255) * k) | 0);
  const lite = (c, a) => {
    const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
    return rgbp((r + (255 - r) * a) | 0, (gr + (246 - gr) * a) | 0, (b + (222 - b) * a) | 0);
  };
  const ink = c => rgbp(18 + (c & 255) * 0.22 | 0, 9 + ((c >> 8) & 255) * 0.17 | 0, 28 + ((c >> 16) & 255) * 0.23 | 0);
  // 暗→明の階調をつくる
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 18, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0), a = p - k, c = src[k], d = src[k + 1];
      r[i] = rgbp(((c & 255) * (1 - a) + (d & 255) * a) | 0, (((c >> 8) & 255) * (1 - a) + ((d >> 8) & 255) * a) | 0, (((c >> 16) & 255) * (1 - a) + ((d >> 16) & 255) * a) | 0);
    }
    return r;
  }
  const R = {
    red: ramp("3c0714 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0a8"),
    gold: ramp("43230c 7a4a12 b4741a e0a526 f5bc32 ffe57a fffbdc"),
    cream: ramp("6e5a60 9c8880 c4b09c ddccb8 f6ead8 fffaf2 ffffff"),
    wood: ramp("22100e 3d2018 65351f 8f5230 b97a45 dfa868 f8d596"),
    leaf: ramp("0d2622 1e4a34 2f7448 4ea455 8fd06a d8f59c"),
    blue: ramp("0d153a 1b2f6b 2c55a8 3f86d4 6fbdf0 bfe8ff f4fdff"),
    teal: ramp("092936 14505a 23807e 43b3a2 93e0c8 e4faec"),
    steel: ramp("201f2c 3a3d50 5d6278 8a90a6 b6bdd0 dde2ee ffffff"),
    pink: ramp("46103a 8c2a5a d04b80 f47ca4 ffb4cc ffe6ee"),
    skin: ramp("5e2a32 8e4a3e bd7452 dd9670 f2b58c ffd8b4 fff0de"),
    plum: ramp("20102e 43245e 6c3f8e 9c68bd caa0e0 f0dcf8"),
    orange: ramp("561a10 8e3214 b9471c ee7422 ff9f3a ffc870 fff0bc"),
    jade: ramp("18302e 33605a 4f8a74 7fb89e aedcc2 dcf5e4 f8fff8"),
    dark: ramp("08060c 15101c 2e2838 4a4256 6e6684 9a94ac"),
    sauce: ramp("120508 250a0c 3f140e 5e2312 843618 b45c26 f0b070")
  };

  // 質感（明るさのゆらぎ）
  const NZ = new Float32Array(65536);
  (() => {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    const L = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) L[i] = h(i & 63, i >> 6);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const xi = x >> 2, yi = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
        const a = L[(yi << 6) | xi], b = L[(yi << 6) | ((xi + 1) & 63)], c = L[(((yi + 1) & 63) << 6) | xi], d = L[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
        NZ[(y << 8) | x] = (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5) * 0.75 + (h(x + 300, y) - 0.5) * 0.25;
      }
    }
  })();
  const nz = (x, y) => NZ[((y & 255) << 8) | (x & 255)];
  const TEX = {
    soft: (u, v) => nz(u, v) * 0.08,
    grain: (u, v) => nz(u >> 2, v * 3) * 0.24 + (nz(u >> 3, v * 2 + ((nz(u, v >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    vgrain: (u, v) => nz(v >> 2, u * 3) * 0.24 + (nz(v >> 3, u * 2 + ((nz(v, u >> 2) * 9) | 0)) > 0.17 ? -0.11 : 0),
    cloth: (u, v) => (((u + v) & 3) === 0 ? -0.07 : ((u - v) & 3) === 0 ? 0.05 : 0) + nz(u, v) * 0.07,
    stone: (u, v) => nz(u, v) * 0.26 + nz(u * 3 + 40, v * 3) * 0.12,
    metal: (u, v) => nz(u * 3, v >> 3) * 0.11,
    speck: (u, v) => nz(u * 5, v * 5) > 0.23 ? 0.13 : nz(u * 7 + 9, v * 7) < -0.24 ? -0.11 : nz(u, v) * 0.05,
    fur: (u, v) => nz(u * 3, v >> 1) * 0.22,
    paper: (u, v) => nz(u >> 1, v >> 1) * 0.14 + nz(u * 5, v) * 0.07
  };
  const pick = (r, v, x, y) => {
    const k = (v * (r.length - 1) + 0.5 + B4[((y & 3) << 2) | (x & 3)] * 0.85) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  };
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const light = (nx, ny, nz2) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz2) * 0.76 + 0.22);
  // ramp と明るさの式から塗り関数をつくる
  const P = (r, fv, t) => (lx, ly, x, y) => pick(r, t ? fv(lx, ly) + t((lx * Z) | 0, (ly * Z) | 0) : fv(lx, ly), x, y);
  const tone = (r, v, t) => P(r, () => v, t);
  const cyl = (x0, x1, r, t) => P(r, lx => 0.96 - Math.abs((lx - x0) / (x1 - x0 || 1) - 0.32) * 1.25, t);
  const vg = (y0, y1, r, t, hi = 0.9, lo = 0.22) => P(r, (lx, ly) => hi - (hi - lo) * clamp((ly - y0) / (y1 - y0 || 1)), t);
  const solid = c => typeof c === "function" ? c : () => c;

  // 回転（中心 ox,oy）と平行移動。引数なしで解除
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  const sx = x => Math.round((x + PX + 0.5) * Z - 0.5), sy = y => Math.round((y + PY + 0.5) * Z - 0.5);
  const at = (x, y) => [OX + TX + (x - OX) * CA - (y - OY) * SA, OY + TY + (x - OX) * SA + (y - OY) * CA];
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const q = at(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1];
    }
    const xa = Math.max(2, sx(a) - 1), xb = Math.min(W - 3, sx(c) + 1), ya = Math.max(2, sy(b) - 1), yb = Math.min(W - 3, sy(d) + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - PY - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - PX - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) g[y * W + x] = col;
      }
    }
  }
  // 楕円（球の陰影）。c は ramp・単色・塗り関数
  function ell(cx, cy, rx, ry, c, t, lo = 0, hi = 1) {
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y);
      let v = lo + (hi - lo) * light(nx, ny, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  // 両端の丸い棒（円柱の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, t, lo = 0, hi = 1) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const isR = c instanceof Uint32Array, fn = isR ? null : solid(c);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let k = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = lx - x0 - k * dx, ey = ly - y0 - k * dy, r = r0 + (r1 - r0) * k, d = (ex * ex + ey * ey) / (r * r);
      if (d > 1) return 0;
      if (!isR) return fn(lx, ly, x, y, k);
      let v = lo + (hi - lo) * light(ex / r, ey / r, Math.sqrt(1 - d));
      if (t) v += t((lx * Z) | 0, (ly * Z) | 0);
      return pick(c, v, x, y);
    });
  }
  function rect(x, y, w, h, c, t) {
    if (w <= 0 || h <= 0) return;
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.8 - 0.36 * (ly - y) / h - 0.14 * (lx - x) / w, t) : solid(c);
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fn);
  }
  function poly(p, c, t) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const fn = c instanceof Uint32Array ? P(c, (lx, ly) => 0.82 - 0.4 * (ly - b) / (f - b || 1) - 0.16 * (lx - a) / (e - a || 1), t) : solid(c);
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < W - 2 && y < W - 2) g[y * W + x] = c; }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w = 1) {
    const a = at(x0, y0), b = at(x1, y1), X0 = sx(a[0]), Y0 = sy(a[1]), X1 = sx(b[0]), Y1 = sy(b[1]);
    const n = Math.max(1, Math.abs(X1 - X0), Math.abs(Y1 - Y0)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(X0 + (X1 - X0) * k / n) - o, y = Math.round(Y0 + (Y1 - Y0) * k / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    }
    grow(Math.max(2, Math.min(X0, X1) - w), Math.max(2, Math.min(Y0, Y1) - w), Math.min(W - 3, Math.max(X0, X1) + w), Math.min(W - 3, Math.max(Y0, Y1) + w));
  }
  const curve = (p, c, w) => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  const tube = (p, r0, r1, c, t, lo, hi) => {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, t, lo, hi);
  };
  const dot = (x, y, c, r = 0.55) => ell(x, y, r, r, c);

  // 部品の縁に光と影を入れる
  function bevel(L) {
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * W + x, c = L[i];
        if (!c) continue;
        if (!L[i - W - 1]) L[i] = lite(c, 0.24);
        else if (!L[i + W + 1]) L[i] = shade(c, 0.66);
        else if (!L[i + 2 * W + 2]) L[i] = shade(c, 0.83);
      }
    }
  }
  // 重ねる部品の境目には濃い線と落ち影
  function comp(d, L, x0, y0, x1, y1) {
    for (let y = Math.max(3, y0 - 1); y <= Math.min(W - 2, y1 + 3); y++) {
      for (let x = Math.max(2, x0 - 1); x <= Math.min(W - 2, x1 + 2); x++) {
        const i = y * W + x, c = L[i];
        if (c) { d[i] = c; continue; }
        if (!d[i]) continue;
        const n = L[i - 1] || L[i + 1] || L[i - W] || L[i + W];
        if (n) d[i] = ink(n);
        else if (L[i - 2 * W - 1] || L[i - 3 * W - 2]) d[i] = shade(d[i], 0.76);
      }
    }
  }
  function layer(buf, fn, rim) {
    const keep = g, box = [bx0, by0, bx1, by1];
    g = buf; bx0 = by0 = W; bx1 = by1 = 0;
    fn();
    if (rim) bevel(g);
    const r = [bx0, by0, bx1, by1];
    g = keep;
    [bx0, by0, bx1, by1] = box;
    return r;
  }
  function part(fn, rim = true) {
    pool.fill(0);
    const r = layer(pool, fn, rim);
    comp(g, pool, r[0], r[1], r[2], r[3]);
    grow(r[0], r[1], r[2], r[3]);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(id, fn, rim = false) {
    let s = cache[id];
    if (!s) {
      const buf = new Uint32Array(W * W);
      s = cache[id] = { buf, r: layer(buf, fn, rim) };
    }
    comp(g, s.buf, s.r[0], s.r[1], s.r[2], s.r[3]);
  }
  // 輪郭線の後から描く光や湯気
  const fx = fn => fxq.push(fn);
  function spark(x, y, r, c1 = R.gold[14], c2 = R.cream[17]) {
    if (r <= 0) return;
    const X = sx(x), Y = sy(y), L = Math.round(r * Z);
    for (let k = 0; k <= L; k++) {
      const c = k < L * 0.5 ? c2 : c1;
      put(X + k, Y, c); put(X - k, Y, c); put(X, Y + k, c); put(X, Y - k, c);
    }
    for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(X + i, Y + j, c2); if (L > 5) put(X + 2 * i, Y + 2 * j, c1); }
  }
  function mote(x, y, r, c) {
    ell(x, y, r, r, c);
    put(sx(x - r * 0.3), sy(y - r * 0.3), lite(c, 0.65));
  }

  function render(f) {
    g = main; g.fill(0); fxq.length = 0; FADE = 0; xf();
    scene(f, f * TAU / N);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, c = g[i];
        if (c) { out[i] = c; continue; }
        const n = g[i - W] || g[i - 1] || g[i + 1] || g[i + W] || (y > 2 ? g[i - 2 * W] : 0);
        out[i] = n ? ink(n) : 0;
      }
    }
    g = out; xf();
    for (const fn of fxq) { xf(); fn(); }
    if (FADE) for (let i = 0; i < W * W; i++) if (out[i] && B4[(((i / W) & 3) << 2) | (i % W & 3)] + 0.47 < FADE) out[i] = 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // かかとの上がり具合
    const u = (1 - Math.cos(t * 2)) / 2;
    const a = u * 0.36;
    const tense = u > 0.6;
    // 床
    still("floor", () => {
      part(() => { rect(7, 60, 55, 3, vg(60, 63, R.steel, TEX.stone, 0.85, 0.35)); line(7, 60, 61.4, 60, R.steel[15]); });
    });
    // つま先（接地点 49,57）を軸に足を回す
    const Q = (x, y) => [49 + (x - 49) * Math.cos(a) - (y - 57) * Math.sin(a), 57 + (x - 49) * Math.sin(a) + (y - 57) * Math.cos(a)];
    const heel = Q(20, 50), ankle = Q(30, 42);
    part(() => {
      const left = ankle[0] - 13;
      poly([[ankle[0] - 9, 6], [ankle[0] + 12, 6], [ankle[0] + 10, 16], [ankle[0] + 7, ankle[1] - 12], [ankle[0] + 6, ankle[1]], [ankle[0] - 6, ankle[1] + 2], [ankle[0] - 8, ankle[1] - 8], [left, 18]],
        (lx, ly, x, y) => pick(R.skin, 0.93 - Math.abs((lx - left) / 25 - 0.4) * 0.85 + TEX.soft(x, y), x, y));
      // 足
      xf(a, 49, 57);
      ell(24, 49, 9, 8, R.skin, TEX.soft, 0.2, 0.92);
      poly([[20, 42], [36, 39], [46, 49], [49, 58], [22, 57]], (lx, ly, x, y) => pick(R.skin, 0.74 - (ly - 48) * 0.016 + TEX.soft(x, y), x, y));
      seg(26, 52, 47, 54, 5, 4, R.skin, TEX.soft, 0.3, 0.85);
      xf();
      const b = Q(46, 55);
      seg(b[0], b[1], 56, 56.5, 3.6, 2.8, R.skin, TEX.soft, 0.3, 0.88);
      ell(ankle[0] + 1, ankle[1], 6, 6, R.skin, TEX.soft, 0.3, 0.95);
    });
    // 指
    part(() => { ell(57, 56.5, 3.1, 2.9, R.skin, null, 0.3, 0.98); });
    ell(58.4, 55, 1.2, 0.9, R.pink, null, 0.7, 1);
    curve([[52.4, 54], [52, 56.6], [53, 59]], R.skin[5]); curve([[54.8, 54.6], [54.6, 56.8], [55.4, 58.8]], R.skin[6]);
    xf(a, 49, 57);
    curve([[24, 56], [31, 56.6], [38, 55.6]], R.skin[6]); curve([[30, 53], [35, 54.4], [40, 54]], R.skin[7]);
    curve([[21, 52], [23, 55], [27, 56]], R.skin[13]);
    xf();
    curve([[ankle[0] + 2, ankle[1] - 2.4], [ankle[0] + 4, ankle[1]], [ankle[0] + 3, ankle[1] + 2.4]], R.skin[6], 2);
    curve([[ankle[0] + 1, ankle[1] - 2.6], [ankle[0] + 2.8, ankle[1]], [ankle[0] + 2, ankle[1] + 2]], R.skin[15]);
    curve([[ankle[0] + 8, 9], [ankle[0] + 6, 22], [ankle[0] + 3, 32]], R.skin[14], 2);
    // ふくらはぎの筋肉
    const cx = ankle[0] - 7, cy = 17 - u * 3;
    part(() => {
      const rx = 6 + u * 1.5, ry = 11 - u * 1.5;
      ell(cx, cy, rx, ry, R.red, TEX.soft, 0.12, 0.92);
      for (const k of [-0.62, -0.2, 0.22, 0.6]) {
        curve([[cx + k * rx * 0.5, cy - ry * 0.86], [cx + k * rx, cy - ry * 0.3], [cx + k * rx * 0.95, cy + ry * 0.25], [cx + k * rx * 0.3, cy + ry * 0.86]], R.red[k < 0 ? 15 : 4], k === -0.2 ? 2 : 1);
      }
    });
    // 腱
    const sxx = cx + 0.5, syy = cy + 9, ex = heel[0] + 1, ey = heel[1] - 1;
    const bend = (1 - u) * 2.5;
    const mx = (sxx + ex) / 2 + bend, my = (syy + ey) / 2;
    part(() => {
      const lo = tense ? 0.55 : 0.3, hi = tense ? 1 : 0.85;
      seg(sxx, syy - 2, mx, my, 3.6 - u * 0.6, 2.8 - u * 0.6, R.cream, null, lo, hi);
      seg(mx, my, ex, ey, 2.8 - u * 0.6, 3.2, R.cream, null, lo, hi);
    });
    for (const [d, c] of [[-1.5, tense ? R.cream[17] : R.cream[13]], [-0.4, tense ? R.cream[14] : R.cream[9]], [0.7, tense ? R.cream[17] : R.cream[12]], [1.7, tense ? R.gold[12] : R.cream[7]]]) {
      curve([[sxx + d, syy - 1], [mx + d * 0.6, my], [ex + d, ey]], c);
    }
    fx(() => {
      if (tense) {
        const k = Math.floor(f / 2) % 2;
        line(mx - 6.6 - k, my - 4, mx - 9.6 - k, my - 6.6, R.gold[11], 2);
        line(mx - 7.4 - k, my, mx - 11 - k, my, R.gold[14], 2);
        line(mx - 6.6 - k, my + 4, mx - 9.6 - k, my + 6.6, R.gold[11], 2);
      }
      if (u > 0.85) spark(ex - 7, ey + 4, 1.8, R.gold[12], R.gold[17]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return achilles_tendon_hi;
}
]);
