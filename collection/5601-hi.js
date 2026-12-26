window.pixelBatch("5601-hi",[
function(){
const mole_poblano_hi = (() => {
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

  // 楕円の縁をなぞる
  const oval = (cx, cy, rx, ry, c, a0 = 0, a1 = TAU, w = 1) => {
    const p = [];
    for (let i = 0; i <= 36; i++) { const a = a0 + (a1 - a0) * i / 36; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    curve(p, c, w);
  };
  function scene(f, t) {
    // 彩色皿
    still("plate", () => {
      ell(34, 47, 29, 15, R.cream, TEX.speck, 0.2, 1);
      ell(34, 47, 26.2, 13.2, P(R.blue, (x, y) => 0.62 - (x - 34) * 0.006 - (y - 47) * 0.014, TEX.speck));
      ell(34, 46.5, 22.6, 10.9, P(R.cream, (x, y) => 0.78 + (x - 34) * 0.004 + (y - 46) * 0.013, TEX.soft));
      oval(34, 47, 28, 14.2, R.cream[16]);
      oval(34, 46.5, 22.6, 10.9, R.cream[5]);
      oval(34, 46.5, 20.4, 9.6, R.blue[9]);
      oval(34, 47, 26.2, 13.2, R.blue[2]);
      for (let k = 0; k < 18; k++) {
        const a = k * TAU / 18, x = 34 + Math.cos(a) * 24.4, y = 46.8 + Math.sin(a) * 12;
        const c = k % 2 ? R.gold : R.orange;
        poly([[x - 1.5, y], [x, y - 0.9], [x + 1.5, y], [x, y + 0.9]], c, TEX.soft);
        const b = a + TAU / 36;
        dot(34 + Math.cos(b) * 24.4, 46.8 + Math.sin(b) * 12, R.cream[15], 0.4);
      }
    });
    // ソース溜まり
    still("sauce", () => {
      ell(31, 47, 19, 8.5, R.sauce, TEX.soft, 0.05, 0.62);
      ell(44, 50, 5, 2.6, R.sauce, TEX.soft, 0.1, 0.6);
      ell(16, 49, 4, 2.4, R.sauce, TEX.soft, 0.1, 0.55);
      oval(31, 47, 16.5, 6.8, R.sauce[10], 2.0, 3.4);
      oval(33, 48, 15, 5.6, R.sauce[8], 0.5, 1.5);
      line(18, 49, 20, 50, R.sauce[15]);
    });
    still("chicken", () => {
      // 骨
      part(() => {
        seg(19, 43, 11, 37, 2.2, 1.8, R.cream, TEX.soft);
        ell(9.5, 37.5, 2.6, 2.6, R.cream, TEX.soft);
        ell(12, 34.5, 2.6, 2.6, R.cream, TEX.soft);
        line(12, 37, 17, 41, R.cream[7]);
      });
      // ソースをまとった鶏肉
      part(() => {
        ell(27, 42, 12, 9, R.sauce, TEX.stone, 0.08, 0.82);
        ell(39, 44, 10, 7.5, R.sauce, TEX.stone, 0.05, 0.78);
        seg(19, 42, 14, 39, 4.5, 2.5, R.sauce, TEX.stone, 0.15, 0.7);
        seg(22, 38, 28, 35.4, 1.1, 0.8, R.sauce[11]);
        line(23, 37, 27, 35.6, R.sauce[16], 2);
        line(35.5, 40.5, 40.5, 39, R.sauce[12], 2);
        line(37, 39.6, 39, 39.1, R.sauce[17]);
        curve([[30, 47], [33, 49], [37, 49.5]], R.sauce[0], 2);
        curve([[29, 46], [33, 48], [37, 48.3]], R.sauce[9]);
        curve([[19, 40], [21, 45], [25, 48]], R.sauce[2]);
        curve([[42, 41], [46, 43], [47, 47]], R.sauce[10]);
      });
      // 白ごま
      const seeds = [[23, 39, 0.3], [29, 41, -0.6], [34, 37, 0.9], [32, 46, -0.2], [39, 43, 0.5], [44, 46, -0.9], [26, 46, 1.2], [41, 40, -0.3], [18, 45, 0.7], [47, 44, 0.1], [25, 36.5, -1.1], [30, 37, 0.2], [37, 47, -0.5], [21, 42, 1.0], [43, 42, 0.8], [34, 42, -1.3]];
      for (const [x, y, a] of seeds) {
        const dx = Math.cos(a) * 0.75, dy = Math.sin(a) * 0.75;
        seg(x - dx + 0.3, y - dy + 0.6, x + dx + 0.3, y + dy + 0.6, 0.55, 0.45, R.sauce[1]);
        seg(x - dx, y - dy, x + dx, y + dy, 0.62, 0.42, R.cream, null, 0.55, 1);
      }
      // 香草と唐辛子
      part(() => {
        ell(50, 46, 4, 2.4, R.leaf, TEX.speck, 0.2, 0.9);
        ell(52, 49, 3, 2, R.leaf, TEX.speck, 0.1, 0.75);
        line(47, 46.6, 53, 45, R.leaf[5]);
        line(50, 46, 51, 44.6, R.leaf[13]);
        line(50.5, 49.6, 54, 48.4, R.leaf[12]);
      });
      part(() => {
        tube([[46, 52], [49, 52.9], [52, 52.8], [55, 52]], 1.7, 0.4, R.red, null, 0.2, 0.95);
        line(46.5, 51.2, 50, 51.8, R.red[16]);
        seg(46, 52, 44, 50.6, 0.8, 0.5, R.leaf);
      });
    });
    // 匙
    const bob = Math.round(Math.sin(t));
    part(() => {
      seg(46, 20 + bob, 58, 9 + bob, 1.5, 2.3, R.wood, TEX.grain, 0.15, 1);
      ell(43, 22 + bob, 7, 4.8, R.wood, TEX.grain, 0.2, 0.95);
      ell(42.5, 21.4 + bob, 5.2, 3, P(R.sauce, (x, y) => 0.25 + (y - 19 - bob) * 0.09, TEX.soft));
      oval(42.5, 21.4 + bob, 5.2, 3, R.wood[14], 0.1, 3.0);
      line(39, 20.2 + bob, 41, 19.6 + bob, R.sauce[15], 2);
      line(47, 18.3 + bob, 56, 10 + bob, R.wood[14]);
    });
    // 垂れるソース
    const k = f % 24, len = Math.min(9, k);
    part(() => {
      seg(39, 25 + bob, 39, 25 + bob + len * 0.7, 1.45, 0.8, R.sauce, null, 0.2, 0.8);
      if (k > 8) {
        const y = 31 + (k - 8) * (k - 8) * 0.07;
        if (y < 37) {
          ell(39, y + 1, 1.6, 2.1, R.sauce, null, 0.15, 0.85);
          dot(38.4, y + 0.4, R.sauce[16], 0.4);
        }
      }
    }, false);
    fx(() => {
      if (k > 8 && 31 + (k - 8) * (k - 8) * 0.07 >= 37) {
        const d = (k - 8) - 9;
        mote(36 - d * 0.3, 36 - Math.max(0, 3 - d * d * 0.2), 0.8, R.sauce[10]);
        mote(42 + d * 0.3, 36 - Math.max(0, 3 - d * d * 0.2), 0.8, R.sauce[10]);
        mote(39, 34.5 - Math.max(0, 3 - d * d * 0.2), 0.6, R.sauce[11]);
      }
      // 湯気
      for (let s = 0; s < 2; s++) {
        for (let j = 0; j < 22; j++) {
          if ((j + Math.floor(f / 2) + s * 5) % 14 > 9) continue;
          const y = 31 - j * 0.45 - s * 3, x = 17 + s * 11 + Math.sin(j * 0.36 - t * 2 + s * 2) * 2;
          line(x, y, x, y - 0.3, R.steel[j > 14 ? 13 : 10], j > 4 && j < 16 ? 2 : 1);
        }
      }
      spark(14, 49, f % 24 < 6 ? 1.6 : 0);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mole_poblano_hi;
},
function(){
const hot_rollers_hi = (() => {
  const SIZE = 70, PX = 1, PY = 1;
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
    const hot = Math.floor(f / 8);
    still("base", () => {
      part(() => {
        poly([[10, 42], [57, 42], [61, 50], [6, 50]], vg(42, 50, R.cream, TEX.soft, 0.95, 0.45));
        line(10, 42.4, 57, 42.4, R.cream[17]);
        rect(5.8, 50, 56.4, 10, vg(50, 60, R.pink, TEX.speck, 0.86, 0.48));
        rect(8, 60, 52, 2, tone(R.pink, 0.3));
        line(6, 50, 61.4, 50, R.cream[17], 2);
        line(6, 57.4, 61.4, 57.4, R.pink[4], 2);
        line(6, 58.6, 61.4, 58.6, R.pink[13]);
        rect(10, 62, 6, 2, R.steel); rect(52, 62, 6, 2, R.steel);
        for (let i = 0; i < 4; i++) line(9 + i * 0.1, 59.3 + 0, 9 + i * 0.1, 59.6, R.pink[5]);
        for (const x of [8, 59]) { dot(x, 52, R.gold[13], 0.7); dot(x, 55.5, R.gold[10], 0.7); }
      });
      // 目盛り窓
      part(() => {
        rect(12, 53, 14, 2.6, tone(R.dark, 0.35));
        for (let i = 0; i < 7; i++) line(13 + i * 2, 53, 13 + i * 2, i % 3 ? 53.6 : 54.6, R.cream[11]);
        rect(29, 52, 19, 4, tone(R.pink, 0.25));
      });
    });
    // 温度ランプ
    part(() => {
      ell(52, 54, 3.2, 3.2, R.gold, TEX.metal);
      ell(52, 54, 1.8, 1.8, f % 12 < 6 ? R.red : tone(R.red, 0.18), null, 0.45, 1);
      dot(51.4, 53.4, f % 12 < 6 ? R.cream[17] : R.red[10], 0.4);
    });
    for (let i = 0; i < 6; i++) {
      const c = i <= hot ? (i === hot ? R.gold : R.orange) : R.steel;
      ell(31 + i * 3, 54, 1.15, 1.15, c, null, i <= hot ? 0.6 : 0.2, i <= hot ? 1 : 0.6);
    }
    function roller(x, y, h, on) {
      const m = on ? R.red : R.pink;
      part(() => {
        rect(x - 2, y + h - 0.5, 5, 3.5, cyl(x - 2.5, x + 2.5, R.gold, TEX.metal));
        const body = cyl(x - 5.5, x + 5.5, m, TEX.speck);
        rect(x - 5, y, 11, h, body);
        ell(x, y + h - 0.5, 5.5, 1.9, body);
        // 起毛のつぶ
        let row = 0;
        for (let yy = y + 2; yy < y + h - 0.5; yy += 2.2, row++) {
          for (let xx = x - 4.4 + (row % 2) * 1.2; xx <= x + 4.6; xx += 2.4) {
            line(xx, yy, xx, yy, on ? R.orange[15] : R.cream[16]);
            line(xx + 0.4, yy + 0.45, xx + 0.4, yy + 0.45, m[5]);
          }
        }
        line(x - 5.3, y + h - 2, x - 3, y + h - 0.8, m[4]);
        ell(x, y, 5.5, 2.7, m, null, on ? 0.55 : 0.6, 1);
        ell(x, y, 3.2, 1.5, R.gold, null, 0.15, 0.6);
        rect(x - 1, y - 3, 3, 3.2, cyl(x - 1.5, x + 1.5, R.gold, TEX.metal));
        ell(x, y - 3, 1.8, 1.25, R.gold, null, 0.65, 1);
        line(x - 3.6, y + 2, x - 3.6, y + h - 3, on ? R.orange[16] : R.cream[17]);
      });
    }
    const xs = [[14, 24, 17], [27, 21, 18], [41, 21, 18], [54, 24, 17], [20, 34, 15], [34, 33, 16]];
    xs.forEach((q, i) => roller(q[0], q[1], q[2], i === hot));
    // 空いた金の芯
    part(() => {
      ell(48, 47, 5, 2.1, R.gold, TEX.metal, 0.1, 0.85);
      rect(46, 34, 4, 13, cyl(45.5, 49.5, R.gold, TEX.metal));
      ell(48, 34, 2.1, 1.5, R.gold, null, 0.6, 1);
      for (let y = 37; y < 46; y += 3) line(46, y, 49.4, y, R.gold[5]);
    });
    fx(() => {
      const q = xs[hot], k = f % 8;
      for (let s = -1; s <= 1; s++) {
        for (let j = 0; j < 20; j++) {
          if ((j + k * 2) % 14 > 10) continue;
          const y = q[1] - 6 - j * 0.45 - (s ? 0 : 2) - k / 3;
          const x = q[0] + s * 4 + Math.sin(j * 0.38 - f * 0.8 + s) * 1.3;
          line(x, y, x, y - 0.3, R.steel[j < 8 ? 10 : 13], j > 3 && j < 15 ? 2 : 1);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_rollers_hi;
},
function(){
const brush_rest_hi = (() => {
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
    const k = f % 24;
    const flip = k >= 16 ? Math.round(Math.sin((k - 16) * Math.PI / 8) * 5) : 0;
    still("board", () => {
      part(() => {
        rect(8, 55, 52, 4, vg(55, 59, R.wood, TEX.grain, 0.78, 0.3));
        line(8, 54.8, 59.4, 54.8, R.wood[15], 2);
        rect(11, 59, 5, 2, tone(R.wood, 0.14, TEX.grain)); rect(52, 59, 5, 2, tone(R.wood, 0.14, TEX.grain));
        for (let x = 14; x < 56; x += 12) line(x, 57, x + 5, 57, R.wood[5]);
      });
    });
    // 尾びれ
    part(() => {
      poly([[20, 46], [13, 39 - flip * 0.6], [6, 32 - flip], [8, 38 - flip], [10, 43 - flip], [9, 47 - flip], [6, 52 - flip], [13, 52 - flip * 0.5], [20, 52]],
        vg(32 - flip, 52 - flip, R.jade, TEX.speck, 0.88, 0.3));
      for (const [x, y] of [[8, 34], [9, 38], [11, 42], [10, 47], [8, 50.5]]) line(x, y - flip, 19, 47 + (y - 42) * 0.2, R.jade[4]);
      for (const [x, y] of [[9, 35], [10, 39.5], [11, 48]]) line(x, y - flip, 16, 46 + (y - 42) * 0.2, R.jade[15]);
    });
    still("fish", () => {
      part(() => {
        ell(37, 47, 21, 9, R.jade, TEX.speck, 0.12, 0.95);
        // うろこ
        for (let i = 0; i < 6; i++) {
          for (let j = 0; j < 4; j++) {
            const x = 24 + i * 4.2 + (j % 2) * 2.1, y = 43.6 + j * 2.9;
            curve([[x, y - 1.7], [x + 1.4, y - 0.9], [x + 2, y], [x + 1.4, y + 0.9], [x, y + 1.7]], R.jade[5]);
            curve([[x - 0.6, y - 1.2], [x + 0.9, y], [x - 0.6, y + 1.2]], R.jade[13]);
          }
        }
        curve([[45.5, 41], [43.5, 44], [43, 47], [43.8, 50], [45.5, 53]], R.jade[4], 2);
        curve([[46.5, 41.5], [44.6, 44.5], [44.2, 47], [45, 50], [46.6, 52.6]], R.jade[14]);
        curve([[25, 42], [31, 39.8], [37, 39.6], [42, 40]], R.jade[17], 2);
        line(29, 41.4, 33, 41, R.cream[17]);
        curve([[20, 51], [28, 55], [40, 55.4], [52, 52]], R.jade[11]);
      });
      part(() => {
        poly([[30, 52], [39, 53], [37, 56], [34, 58], [32, 55]], R.jade, TEX.speck);
        line(33, 53, 34, 57, R.jade[4]); line(36, 53, 35, 57, R.jade[5]);
      });
      // 目と口
      ell(51, 45, 2.8, 2.8, R.cream, null, 0.5, 1);
      ell(51.5, 45.1, 1.5, 1.7, R.dark, null, 0.05, 0.45);
      dot(50.9, 44.2, R.cream[17], 0.5);
      curve([[54, 49.2], [55.5, 49], [57.2, 47.8]], R.jade[1], 2);
      dot(56, 45, R.jade[5], 0.4);
      ell(34, 39.8, 6.2, 2, R.jade, null, 0.15, 0.4);
    });
    // 筆の軸
    still("brush", () => {
      part(() => {
        seg(12, 20, 41, 37, 2.4, 2.4, R.wood, TEX.grain, 0.3, 1);
        line(14, 19.6, 39, 34.3, R.wood[16]);
        for (const x of [20.5, 32.5]) {
          const y = 20 + (x - 12) * 0.586;
          seg(x, y, x + 0.7, y + 0.4, 2.7, 2.7, R.wood, null, 0.12, 0.7);
          line(x - 1, y + 2, x + 1.8, y - 2.4, R.wood[1]);
        }
        seg(10, 19, 12, 20, 2.7, 2.7, R.red, null, 0.2, 0.9);
        curve([[9.5, 18], [7.6, 15.4], [7.2, 13.4], [8.4, 11.4], [10.2, 11], [11.6, 13], [12, 15], [11, 17.6]], R.red[9], 2);
        curve([[9, 14], [9.8, 12], [10.8, 13]], R.red[15]);
      });
      part(() => {
        seg(40, 36.5, 45, 39.5, 3.2, 3.2, R.cream, TEX.metal, 0.35, 1);
        line(41.5, 40, 44.6, 41.9, R.cream[6], 2);
        line(40.6, 34.6, 45.6, 37.6, R.cream[17]);
      });
      part(() => {
        seg(46, 40, 50, 42, 3.6, 3, R.dark, TEX.fur, 0.2, 0.85);
        seg(50, 42, 59, 45, 3, 0.4, R.dark, TEX.fur, 0.15, 0.75);
        curve([[46.5, 38.6], [50, 40.4], [55, 43]], R.dark[13]);
        curve([[46, 41], [51, 43], [57, 44.8]], R.dark[10]);
        curve([[47, 37.6], [49.5, 38.8], [51.5, 39.6]], R.dark[16]);
      });
    });
    // 墨の滴
    if (k < 15) {
      const r = 0.8 + k * 0.14;
      part(() => { ell(58, 46 + r, r, r * 1.2, R.dark, null, 0.1, 0.8); dot(57.6, 46 + r * 0.6, R.dark[16], 0.35); });
    } else if (k < 20) {
      const y = 49 + (k - 15) * (k - 15) * 0.6;
      part(() => { ell(59, Math.min(y, 59.5), 2, 2.6, R.dark, null, 0.1, 0.8); dot(58.4, Math.min(y, 59.5) - 1, R.dark[16], 0.45); });
    } else {
      const w = k - 19;
      part(() => { ell(59, 58.4, 2 + w * 0.9, 1.3, R.dark, null, 0.15, 0.75); line(58, 58, 60, 58, R.dark[13]); });
      fx(() => { mote(56 - w, 55 - w, 0.7, R.dark[5]); mote(62 + Math.min(w, 2), 55 - w, 0.7, R.dark[5]); });
    }
    fx(() => {
      if (k >= 17) {
        mote(5, 27 - flip, 0.9, R.blue[12]); mote(8.5, 25 - flip, 0.7, R.blue[13]); mote(4.5, 30.5 - flip, 0.7, R.blue[10]);
      }
      spark(24, 43, f < 8 ? 2.6 : 0, R.jade[15], R.cream[17]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brush_rest_hi;
},
function(){
const kilometer_post_hi = (() => {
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
    still("ground", () => {
      part(() => {
        ell(34, 59, 27, 6, R.wood, TEX.stone, 0.05, 0.75);
        ell(34, 57, 26, 4.2, R.leaf, TEX.speck, 0.25, 0.85);
        for (let i = 0; i < 44; i++) {
          const x = 11 + (i * 29) % 46, y = 55.4 + (i * 13) % 5 * 0.8;
          line(x, y, x + (i % 3 - 1) * 0.5, y - 1.2, R.leaf[9 + i % 7]);
        }
        for (const [x, y] of [[17, 62], [27, 63.4], [43, 62.6], [52, 61]]) ell(x, y, 1.5, 0.9, R.cream, TEX.stone, 0.1, 0.7);
      });
    });
    still("post", () => {
      part(() => {
        rect(23, 29, 16.2, 28, vg(20, 80, R.cream, TEX.stone, 0.98, 0.55));
        rect(39, 29, 7, 25, tone(R.cream, 0.4, TEX.stone));
        poly([[38.6, 53.4], [45.5, 53.4], [38.6, 56.5]], tone(R.cream, 0.4, TEX.stone));
        poly([[23, 29], [30, 25], [45.5, 25], [38.6, 29]], tone(R.cream, 0.93, TEX.stone));
        poly([[38.6, 29], [45.5, 25], [45.5, 29], [38.6, 33]], tone(R.cream, 0.55, TEX.stone));
        rect(23, 33, 16.2, 6, vg(32.5, 38.5, R.red, TEX.soft, 0.75, 0.38));
        rect(39, 33, 7, 6, tone(R.red, 0.18, TEX.soft));
        line(23, 32.8, 38.4, 32.8, R.red[14]); line(23, 38.2, 38.4, 38.2, R.red[3]);
        line(39, 29.6, 39, 55.6, R.cream[5]);
        line(23, 29.2, 38, 29.2, R.cream[17]);
        rect(24, 30, 2, 2, tone(R.cream, 1));
        line(24, 40, 24, 54, R.cream[16], 2);
        curve([[43, 42], [42, 45], [43.4, 47], [42.6, 50]], R.cream[3]);
        curve([[25, 54], [27, 52.6], [28, 54.4]], R.cream[6]);
      });
      // 矢印の印
      part(() => {
        poly([[26, 46], [31, 46], [31, 43], [37, 48], [31, 53], [31, 50], [26, 50]], R.red, TEX.soft);
      });
      dot(29, 56, R.cream[6], 0.6); dot(36, 41.5, R.cream[6], 0.6);
      dot(33, 30.8, R.cream[5], 0.5);
    });
    // 草と花
    const sw = Math.sin(t * 2);
    [[13, 57, 8], [18, 60, 6], [21, 57, 5], [45, 58, 7], [51, 56, 10], [56, 59, 6]].forEach(q => {
      part(() => {
        const blade = (dx, dy, m) => tube([[q[0], q[1]], [q[0] + dx * 0.35 + sw * 0.3, q[1] - q[2] * 0.6 + dy * 0.5], [q[0] + dx + sw, q[1] - q[2] + dy]], 1.5, 0.3, m, null, 0.4, 1);
        blade(-3, 2, R.leaf); blade(3, 3, R.leaf); blade(0, 0, R.leaf);
        line(q[0], q[1], q[0] + sw * 0.4, q[1] - q[2] * 0.7, R.leaf[15]);
      });
    });
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - 1.57;
        ell(52 + sw + Math.cos(a) * 1.8, 46 + Math.sin(a) * 1.8, 1.4, 1.4, R.gold, null, 0.45, 1);
      }
      ell(52 + sw, 46, 1.1, 1.1, R.orange);
    });
    // 小鳥
    const flap = f >= 30 && f < 46;
    const hop = flap ? -Math.round(Math.sin((f - 30) * Math.PI / 16) * 4) : 0;
    const tilt = f >= 8 && f < 22 ? 0.35 : 0;
    for (const x of [31, 37]) {
      line(x, 23.6 + hop, x, 27 + hop, R.orange[5], 2);
      line(x, 27 + hop, x + 2, 27.3 + hop, R.orange[6], 2);
      line(x, 27 + hop, x - 1.2, 27.4 + hop, R.orange[5]);
    }
    part(() => {
      poly([[26, 18 + hop], [17, 13 + hop], [18, 16 + hop], [16.5, 17.5 + hop], [18, 19 + hop], [27, 23 + hop]], vg(13 + hop, 23 + hop, R.blue, TEX.fur, 0.7, 0.2));
      line(19, 15 + hop, 27, 20 + hop, R.blue[11]); line(19, 18 + hop, 27, 22 + hop, R.blue[2]);
    });
    part(() => {
      ell(32, 20 + hop, 9, 6, R.blue, TEX.fur, 0.1, 0.78);
      ell(35, 22 + hop, 6.2, 3.9, R.cream, TEX.fur, 0.3, 0.95);
    });
    part(() => {
      xf(tilt, 38, 18 + hop);
      ell(39, 14 + hop, 6, 5.7, R.blue, TEX.fur, 0.18, 0.85);
      ell(41, 16.2 + hop, 3.7, 2.7, R.cream, TEX.fur, 0.45, 1);
      poly([[44, 12 + hop], [48, 13 + hop], [51, 15 + hop], [44, 17 + hop]], vg(12 + hop, 17 + hop, R.orange, null, 0.95, 0.4));
      line(45, 15 + hop, 50, 15 + hop, R.orange[4]);
      ell(41, 13.3 + hop, 1.3, 1.6, R.dark, null, 0, 0.3);
      dot(40.6, 12.6 + hop, R.cream[17], 0.45);
      ell(43, 16.3 + hop, 1.1, 0.8, R.pink, null, 0.6, 0.9);
      curve([[36, 9.6 + hop], [38, 7.6 + hop], [40, 8.6 + hop]], R.blue[9], 2);
      xf();
    });
    const wy = flap ? (Math.floor(f / 2) % 2 ? -9 : 4) : 2;
    part(() => {
      poly([[34, 18 + hop], [24, 18 + hop + wy], [22, 22 + hop + wy * 0.6], [25, 22 + hop + wy * 0.4], [33, 24 + hop]], tone(R.blue, 0.45, TEX.fur));
      line(25, 19 + hop + wy, 32.5, 19.4 + hop, R.blue[13]);
      line(25, 20.6 + hop + wy * 0.8, 32, 21 + hop, R.blue[10]);
      line(25.5, 21.6 + hop + wy * 0.5, 32, 22.6 + hop, R.blue[3]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kilometer_post_hi;
},
function(){
const nurarihyon_hi = (() => {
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
    const sip = f >= 6 && f < 20;
    const lift = f >= 4 && f < 22 ? Math.min(6, Math.min(f - 3, 22 - f) * 2) : 0;
    const br = Math.sin(t) > 0.3 ? 1 : 0;
    still("zabuton", () => {
      part(() => {
        ell(36, 58, 24, 5, R.pink, TEX.cloth, 0.1, 0.7);
        for (let i = 0; i < 9; i++) { const x = 18 + i * 4.5; line(x, 59, x + 1, 60.4, R.pink[13], 2); }
        for (const x of [13, 57]) {
          rect(x, 57.5, 3, 3.6, cyl(x - 0.5, x + 2.5, R.gold));
          line(x + 0.5, 59.5, x + 0.3, 61.4, R.gold[6]); line(x + 1.7, 59.5, x + 2, 61.4, R.gold[12]);
        }
      });
    });
    // 羽織と着物
    part(() => {
      poly([[29, 33 + br], [46, 33 + br], [56, 44], [59, 58], [15, 58], [19, 44]], cyl(15, 59, R.blue, TEX.cloth));
      poly([[33, 34], [43, 34], [40, 52], [37, 52]], vg(34, 52, R.cream, TEX.cloth, 0.6, 0.35));
      poly([[35, 34], [41, 34], [38, 46]], tone(R.cream, 0.82, TEX.cloth));
      line(33, 34, 37, 56, R.gold[12], 2); line(43, 34, 40, 56, R.gold[10], 2);
      rect(31, 51, 14, 3, vg(51, 54, R.wood, TEX.cloth));
      line(31, 51, 44.4, 51, R.wood[13]); line(31, 52.4, 44, 52.4, R.gold[9]);
      for (const q of [[22, 48], [52, 49], [25, 54]]) {
        ell(q[0], q[1], 2.5, 2.5, R.cream, null, 0.6, 1);
        for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 1.57; dot(q[0] + Math.cos(a) * 1.1, q[1] + Math.sin(a) * 1.1, R.blue[4], 0.55); }
      }
      curve([[27, 40], [24, 47], [22, 57]], R.blue[2], 2); curve([[50, 40], [52.6, 47], [54, 57]], R.blue[2], 2);
      curve([[29, 44], [28, 50], [29, 57]], R.blue[9]); curve([[47, 44], [48, 50], [47, 57]], R.blue[3]);
    });
    // 後ろに突き出た長い頭
    still("head", () => {
      part(() => {
        ell(20, 17, 14, 9.5, R.skin, TEX.soft, 0.15, 0.92);
        seg(22, 17, 37, 22, 9.5, 9, R.skin, TEX.soft, 0.2, 0.9);
        ell(18, 13.5, 8.5, 4, R.skin, TEX.soft, 0.68, 0.98);
        curve([[24, 11.6], [27, 12.8], [30, 15]], R.skin[7]);
        curve([[13, 21], [18, 23.4], [25, 24]], R.skin[8]);
        curve([[9, 17], [8.6, 20], [11, 23]], R.skin[9]);
        for (const [x, y] of [[26, 19], [29, 17], [22, 9.8], [11, 14]]) dot(x, y, R.skin[8], 0.5);
        line(13, 13, 15, 11.6, R.skin[17], 2); line(16.5, 10.6, 18, 10.3, R.skin[17]);
      });
      part(() => {
        ell(40, 24, 10, 10.5, R.skin, TEX.soft, 0.25, 0.98);
      });
      // 後ろ髪
      for (let i = 0; i < 6; i++) curve([[23 + i * 0.6, 24 + i * 0.5], [27 + i * 0.5, 27 + i], [29 + i * 0.3, 31 + i * 0.9]], R.steel[11 + i % 3 * 2], 2);
      curve([[22.6, 24.6], [25, 29], [29, 33], [31, 36]], R.steel[8]);
      part(() => {
        ell(31.5, 26, 2.7, 3.5, R.skin, null, 0.25, 0.85);
        curve([[30.8, 24], [32.6, 25], [32.4, 27], [31.2, 28]], R.skin[5]);
      });
      // 眉と目（にやり）
      seg(36, 19, 41, 20, 1.2, 0.8, R.steel, null, 0.6, 1); seg(46, 20, 50, 18, 0.8, 1.2, R.steel, null, 0.6, 1);
      line(36, 18.6, 34.6, 21, R.steel[15]); line(50, 17.6, 51, 19.6, R.steel[15]);
      curve([[36.8, 23.2], [39, 21.8], [41.2, 23]], R.dark[2], 2);
      curve([[45.6, 23], [47.6, 21.8], [49.4, 23]], R.dark[2], 2);
      line(37.6, 24.2, 40.4, 24, R.skin[9]); line(46.4, 24.2, 48.8, 23.8, R.skin[9]);
      curve([[36, 16.2], [39, 15], [42, 15.4]], R.skin[7]); curve([[38, 13.2], [41, 12.6], [43, 13.2]], R.skin[8]);
      seg(44, 23, 45, 26, 0.7, 1.3, R.skin, null, 0.25, 0.85);
      curve([[37.6, 29], [39, 30.4], [41, 31.2], [43, 31], [45, 30], [47, 28]], R.sauce[2], 2);
      curve([[39.6, 31], [42, 32], [44, 31]], R.skin[7]);
      line(41, 30.4, 44, 30.2, R.cream[16]);
      ell(37.4, 27.4, 1.7, 1, R.pink, null, 0.55, 0.8);
      ell(48.2, 27.4, 1.3, 0.9, R.pink, null, 0.5, 0.75);
      curve([[36, 26], [36.6, 29]], R.skin[7]);
    });
    // 袖と湯呑み
    const cy = 46 - lift * 2.4, cx = 45;
    part(() => {
      seg(22, 43, cx - 6, cy + 5, 5, 4, R.blue, TEX.cloth, 0.2, 0.82);
      seg(54, 43, cx + 7, cy + 5, 5, 4, R.blue, TEX.cloth, 0.08, 0.6);
      line(23, 40, cx - 8, cy + 3, R.blue[11]);
      curve([[26, 46], [31, 47], [cx - 8, cy + 8]], R.blue[2]);
    });
    part(() => {
      rect(cx - 5, cy, 11, 10, cyl(cx - 5.5, cx + 5.5, R.jade, TEX.speck));
      ell(cx, cy, 5.5, 1.9, R.jade, null, 0.65, 1);
      ell(cx, cy, 3.9, 1.1, R.leaf, null, 0.2, 0.55);
      rect(cx - 5, cy + 6, 11, 1.2, cyl(cx - 5.5, cx + 5.5, R.blue));
      line(cx - 4.6, cy + 4.6, cx + 5, cy + 4.6, R.blue[9]);
      rect(cx - 4, cy + 10, 9, 1.2, tone(R.jade, 0.35, TEX.stone));
      line(cx - 3.4, cy + 1.6, cx - 3.4, cy + 5, R.jade[17], 2);
    });
    for (const [dx, m] of [[-5.5, 1], [6, -1]]) {
      part(() => {
        ell(cx + dx, cy + 7, 3.1, 2.7, R.skin, null, 0.25, 0.95);
        for (let i = 0; i < 3; i++) line(cx + dx + m * 0.6, cy + 5.6 + i * 1.3, cx + dx + m * 2.6, cy + 5.8 + i * 1.3, R.skin[5]);
      });
    }
    if (f >= 30 && f < 46) FADE = Math.sin((f - 30) * Math.PI / 16) * 0.62;
    fx(() => {
      if (!sip) {
        for (let s = 0; s < 2; s++) {
          for (let j = 0; j < 17; j++) {
            if ((j + Math.floor(f / 2) + s * 4) % 11 > 7) continue;
            const x = 52 + s * 4 + Math.sin(j * 0.42 + t * 3 + s * 2) * 1.2, y = cy - 2 - j * 0.42;
            line(x, y, x, y - 0.3, R.steel[12], j > 3 && j < 13 ? 2 : 1);
          }
        }
      }
      if (f >= 28) {
        spark(57, 16, f % 8 < 4 ? 2.6 : 1.4, R.plum[9], R.plum[16]);
        spark(10, 38, f % 8 < 4 ? 1.4 : 2.6, R.plum[9], R.plum[16]);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nurarihyon_hi;
},
function(){
const engine_driver_hi = (() => {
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
    const pull = f % 24 >= 8 && f % 24 < 19;
    const d = pull ? 3 : 0;
    still("cab", () => {
      // 運転台の外板
      part(() => {
        rect(6, 14, 42, 49, cyl(6, 47, R.dark, TEX.metal));
        rect(4, 10, 46, 5, vg(10, 15, R.red, TEX.soft, 0.75, 0.2));
        line(4, 10, 49, 10, R.red[14]);
        rect(11, 19, 32, 29, tone(R.wood, 0.14, TEX.vgrain));
        rect(13, 21, 28, 27, vg(21, 48, R.dark, TEX.soft, 0.06, 0.28));
        line(13, 30, 40, 30, R.dark[1]); line(27, 21, 27, 30, R.dark[5]);
        ell(19, 25, 2.4, 2.4, R.cream, null, 0.2, 0.7); line(19, 25, 20.2, 23.8, R.red[8]);
        line(9, 15.6, 9, 61, R.dark[13]); line(45.6, 15.6, 45.6, 61, R.dark[2]);
        for (let x = 9; x <= 45; x += 6) { dot(x, 17, R.steel[11]); dot(x, 60, R.steel[9]); }
        for (let y = 22; y <= 58; y += 7) { dot(8, y, R.steel[11]); dot(45, y, R.steel[8]); }
        rect(10, 55, 34, 2, vg(55, 57, R.gold, TEX.metal, 0.8, 0.4));
        line(10, 55, 43.6, 55, R.gold[16]);
      });
      // 汽笛
      part(() => {
        rect(55, 18, 6, 9, cyl(54.5, 60.5, R.gold, TEX.metal));
        rect(54, 16, 8, 3, cyl(53.5, 61.5, R.gold, TEX.metal));
        ell(58, 15, 2, 1.8, R.gold);
        rect(56, 27, 4, 4, cyl(55.5, 59.5, R.gold, TEX.metal));
        rect(46, 30, 15, 3, vg(30, 33, R.steel, TEX.metal, 0.85, 0.3));
        line(56.4, 18.5, 56.4, 26, R.gold[17]);
        line(55, 24.5, 60, 24.5, R.gold[4]);
      });
    });
    // 身を乗り出す機関士
    const lean = Math.round(Math.sin(t));
    part(() => {
      poly([[17 + lean, 40], [35 + lean, 39], [42, 50], [39, 53], [13, 53], [15, 45]], cyl(14, 42, R.blue, TEX.cloth));
      curve([[22, 44], [21, 48], [22, 52.6]], R.blue[2]); curve([[34, 44], [36, 48], [35, 52.6]], R.blue[2]);
      line(28 + lean, 44, 28, 52.6, R.blue[3]);
      for (const y of [47, 50]) { dot(24, y, R.gold[14], 0.7); dot(24.3, y + 0.3, R.gold[5], 0.3); }
      curve([[30, 49], [33, 49.5], [33, 52]], R.blue[11]);
    });
    part(() => {
      poly([[19 + lean, 39], [36 + lean, 38], [31 + lean, 47], [27 + lean, 43]], R.red, TEX.cloth);
      line(20 + lean, 39, 35 + lean, 38.6, R.red[15]);
      for (const [x, y] of [[26, 40.4], [31, 41.4], [29, 43.6]]) dot(x + lean, y, R.cream[16], 0.45);
      poly([[20 + lean, 39], [13 + lean, 43], [16 + lean, 43], [19 + lean, 44]], R.red, TEX.cloth);
      curve([[28 + lean, 41], [31 + lean, 45]], R.red[4]);
    });
    part(() => {
      ell(29 + lean, 31, 10, 9.5, R.skin, TEX.soft, 0.2, 0.98);
      ell(20 + lean, 32, 2.6, 3.1, R.skin, null, 0.3, 0.85);
      curve([[20 + lean, 30.6], [21 + lean, 32], [19.8 + lean, 33.4]], R.skin[4]);
    });
    // もみあげ
    curve([[22 + lean, 26], [22.6 + lean, 30], [23.6 + lean, 32]], R.wood[5], 3);
    curve([[21.6 + lean, 26], [22 + lean, 29]], R.wood[9]);
    for (const x of [34, 39.6]) {
      ell(x + lean, 30, 1.1, 1.7, R.dark, null, 0, 0.3);
      dot(x - 0.4 + lean, 29.1, R.cream[17], 0.4);
    }
    curve([[32 + lean, 27], [33.5 + lean, 25.8], [35.6 + lean, 26.2]], R.wood[4], 2);
    curve([[38 + lean, 26], [39.6 + lean, 25.8], [41 + lean, 27]], R.wood[4], 2);
    ell(38 + lean, 33, 1.8, 1.6, R.skin, null, 0.25, 0.8);
    ell(31.4 + lean, 33.4, 2, 1.1, R.pink, null, 0.55, 0.85);
    // 口ひげ
    seg(36.5 + lean, 35.4, 31 + lean, 36.6, 1.7, 0.8, R.wood, TEX.fur, 0.2, 0.8);
    seg(37 + lean, 35.2, 41.6 + lean, 36.2, 1.4, 0.7, R.wood, TEX.fur, 0.15, 0.7);
    if (pull) ell(36.5 + lean, 38, 1.7, 1.2, R.red, null, 0.05, 0.35);
    else curve([[34 + lean, 37.8], [36 + lean, 38.4], [38 + lean, 37.8]], R.skin[3]);
    // 縞の帽子
    part(() => {
      const stripe = (lx, ly, x, y) => {
        const blue = Math.floor((lx - lean) / 2.6) % 2;
        const v = 0.92 - (ly - 13) * 0.04 - Math.abs(lx - 25 - lean) * 0.02 + TEX.cloth(x, y);
        return pick(blue ? R.blue : R.cream, blue ? v * 0.7 : v, x, y);
      };
      ell(28 + lean, 20, 11, 6.5, stripe);
      rect(19 + lean, 22, 20, 3, stripe);
      rect(19 + lean, 24, 20, 2, vg(23.5, 26, R.blue, TEX.cloth, 0.45, 0.15));
      poly([[35 + lean, 24], [45 + lean, 25], [46 + lean, 27], [36 + lean, 27]], vg(24, 27, R.dark, null, 0.75, 0.2));
      line(37 + lean, 24.6, 44 + lean, 25.4, R.dark[15]);
      ell(33 + lean, 22, 2.1, 2.1, R.gold);
      dot(33 + lean, 22, R.gold[4], 0.6);
    });
    // 紐を引く腕
    const hx = 51, hy = 39 + d;
    curve([[56, 31], [hx + 2, hy - 2]], R.cream[13], 2);
    curve([[hx + 2, hy - 2], [hx + 1, hy + 6]], R.cream[11], 2);
    part(() => {
      rect(hx - 0.2, hy + 5.6, 3.4, 4.2, cyl(hx - 0.5, hx + 3, R.red));
      line(hx + 0.4, hy + 9, hx + 0.2, hy + 11, R.red[8]); line(hx + 2, hy + 9, hx + 2.4, hy + 11, R.red[12]);
    });
    part(() => {
      seg(33 + lean, 43, 42, 49 + d * 0.5, 3.8, 3.4, R.blue, TEX.cloth, 0.25, 0.85);
      seg(42, 49 + d * 0.5, hx, hy + 2, 3.4, 2.6, R.blue, TEX.cloth, 0.12, 0.7);
      seg(hx - 2.6, hy + 4.6, hx - 0.8, hy + 2.8, 2.9, 2.8, R.blue, null, 0.05, 0.45);
      curve([[36, 43.6], [42, 46.4], [46, 45]], R.blue[11]);
    });
    part(() => {
      ell(hx + 1, hy + 1, 3.3, 3.3, R.skin, null, 0.25, 0.98);
      for (let i = 0; i < 3; i++) line(hx - 0.5, hy - 0.4 + i * 1.3, hx + 2.4, hy - 0.4 + i * 1.3, R.skin[4]);
    });
    // 白い蒸気
    if (pull) {
      const k = f % 24 - 8;
      part(() => {
        const puff = (x, y, rx, ry) => ell(x, y, rx, ry, R.steel, TEX.soft, 0.55, 1);
        puff(57, 11 - k * 0.3, 2.5 + Math.min(k, 4) * 0.5, 2.5 + Math.min(k, 3) * 0.4);
        puff(59, 9.4 - k * 0.3, 2, 1.8);
        if (k > 2) { puff(51 - k * 0.6, 8 - Math.min(k, 6) * 0.2, 2 + k * 0.25, 2 + k * 0.2); puff(53 - k * 0.6, 9, 2, 1.7); }
        if (k > 5) { puff(43 - k * 0.8, 6, 3, 2.4); puff(40 - k * 0.8, 7, 2.2, 1.9); }
      });
      fx(() => { mote(62, 9, 0.6, R.gold[15]); mote(63, 13, 0.6, R.gold[15]); });
    } else {
      const k = (f + 5) % 24;
      if (k < 12) part(() => { ell(56 - k * 0.8, 10 - k * 0.3, 2.8 - k * 0.15, 2.4 - k * 0.12, R.steel, TEX.soft, 0.5, 0.95); });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return engine_driver_hi;
},
function(){
const shepherd_crook_hi = (() => {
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
    const tilt = 0.09 * Math.sin(t * 2);
    const swing = 0.55 * Math.sin(t * 2 - 1.2) + 0.15 * Math.sin(t * 4);
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const world = (x, y) => [28 + (x - 28) * co - (y - 58) * si, 58 + (x - 28) * si + (y - 58) * co];
    xf(tilt, 28, 58);
    part(() => {
      const pts = [[28, 60], [28, 52], [28, 44], [27.4, 37], [27, 30], [27.4, 24], [28, 19], [30, 12], [35, 8], [42, 8], [48, 11], [51, 17], [50, 23], [46, 26], [42, 24], [41, 20], [43, 18]];
      const wood = (lx, ly, x, y) => {
        const v = 0.52 + (27.6 - lx) * 0.05 * (ly > 14 ? 1 : 0) + (ly < 14 ? (14 - ly) * 0.04 : 0);
        return pick(R.wood, v + TEX.vgrain((lx * Z) | 0, (ly * Z) | 0) * 0.8, x, y);
      };
      for (let i = 0; i < pts.length - 1; i++) {
        const r = i < 12 ? 3 : 3 - (i - 11) * 0.3;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, i < 11 ? 3 : r - 0.3, wood);
      }
      curve(pts.slice(0, 13).map(p => [p[0] - 1.2, p[1] - (p[1] < 14 ? 1.2 : 0)]), R.wood[14]);
      curve(pts.slice(0, 7).map(p => [p[0] + 0.6, p[1]]), R.wood[5]);
      curve(pts.slice(6, 14).map(p => [p[0] + (p[0] > 45 ? 0.8 : 0.4), p[1] + (p[1] < 16 ? 1 : 0)]), R.wood[4]);
      for (const [x, y] of [[28, 49], [27, 36], [44, 9], [49.6, 20]]) { ell(x, y, 1, 1.4, R.wood[2]); dot(x - 0.2, y - 0.3, R.wood[9], 0.35); }
      ell(28, 60.2, 3.5, 1.9, R.steel, TEX.metal, 0.05, 0.6);
    });
    // 握りの革紐
    part(() => {
      rect(24, 27, 8, 10, cyl(23.5, 31.5, R.wood, TEX.stone));
      for (let y = 28; y < 37; y += 2.4) { line(24, y + 2, 31, y - 0.6, R.wood[13], 2); line(24, y + 2.8, 31, y + 0.2, R.wood[2]); }
    });
    part(() => {
      rect(24, 20, 8, 3.2, cyl(23.5, 31.5, R.red, TEX.cloth));
      for (let x = 24.6; x < 31.6; x += 1.8) dot(x, 21.5, R.gold[14], 0.4);
    });
    xf();
    // 鈴と革紐
    const a = world(31, 22);
    const bx = a[0] + 12 + Math.sin(swing) * 7, by = a[1] + 6 + Math.cos(swing) * 8;
    part(() => {
      seg(a[0], a[1], a[0] + 6, a[1] + 3, 1.2, 1.2, R.red);
      seg(a[0] + 6, a[1] + 3, bx, by, 0.9, 0.9, R.red);
      tube([[a[0], a[1] + 1], [a[0] + 2 + Math.sin(swing) * 2, a[1] + 8], [a[0] + 4 + Math.sin(swing) * 6, a[1] + 14]], 0.95, 0.5, R.red, null, 0.15, 0.7);
    });
    xf(-swing * 0.7, bx, by);
    part(() => {
      ell(bx, by + 2, 2.5, 2.3, R.gold);
      poly([[bx - 3, by + 3], [bx + 3, by + 3], [bx + 3.8, by + 7], [bx + 5.2, by + 11], [bx - 5.2, by + 11], [bx - 3.8, by + 7]], cyl(bx - 5, bx + 5, R.gold, TEX.metal));
      rect(bx - 6, by + 10.5, 13, 2.6, cyl(bx - 6.5, bx + 7, R.gold, TEX.metal));
      line(bx - 3.6, by + 7.5, bx + 3.6, by + 7.5, R.gold[4]);
      line(bx - 3.6, by + 8.4, bx + 3.6, by + 8.4, R.gold[15]);
      line(bx - 2, by + 3.6, bx - 3.6, by + 10, R.gold[17], 2);
    });
    part(() => { ell(bx - swing * 3, by + 15, 2, 2, R.gold, null, 0.1, 0.8); });
    xf();
    // 足元の草
    part(() => {
      rect(13, 62, 31, 2, R.leaf, TEX.speck);
      for (let i = 0; i < 17; i++) {
        const x = 14 + i * 1.75, sw = (i % 3 - 1) * 2 + Math.sin(t + i * 0.55) * 0.8;
        seg(x, 63, x + sw, 57 + (i % 3) * 1.6 + Math.abs(i - 8) * 0.2, 1.3, 0.3, R.leaf, null, i % 2 ? 0.2 : 0.45, i % 2 ? 0.8 : 1);
      }
    });
    fx(() => {
      if (Math.abs(Math.sin(t * 2 - 1.2)) > 0.75) {
        const s = Math.sin(t * 2 - 1.2) > 0 ? 1 : -1;
        for (let r = 9; r <= 12; r += 3) {
          const p = [];
          for (let j = -6; j <= 6; j++) p.push([bx + s * (r - Math.abs(j) * Math.abs(j) * 0.11), by + 9 + j * 0.55]);
          curve(p, r > 9 ? R.blue[9] : R.gold[11], 2);
        }
      }
      spark(bx - 2, by + 5, f % 24 < 6 ? 2.4 : 0);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shepherd_crook_hi;
},
function(){
const manakin_hi = (() => {
  const SIZE = 78, PX = 5, PY = 5;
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
    const slide = f < 36;
    const x = slide ? Math.round(8 - f * 16 / 35) : Math.round(-8 + (f - 35) * 16 / 13);
    const hop = slide ? 0 : -Math.round(Math.sin((f - 35) * Math.PI / 13) * 7);
    const step = slide ? Math.floor(f / 4) % 2 : 0;
    const snap = (f >= 14 && f < 18) || (f >= 30 && f < 34);
    const bob = slide && step ? 1 : 0;
    // 枝
    still("branch", () => {
      part(() => {
        const bark = (lx, ly, px, py) => pick(R.wood, 0.82 - (ly - 49) * 0.085 + TEX.grain(px, py), px, py);
        seg(6, 54, 62, 52, 4, 3, bark);
        seg(16, 56, 11, 62, 2, 1, R.wood, TEX.grain, 0.1, 0.6);
        curve([[12, 53], [18, 52.4], [24, 53.2]], R.wood[3]);
        curve([[34, 55], [42, 53.6], [50, 53]], R.wood[3]);
        line(10, 51, 22, 50.6, R.wood[14]); line(38, 49.6, 56, 49.4, R.wood[13]);
        ell(44, 54, 2.2, 1.5, R.wood, null, 0, 0.45); dot(44, 54, R.wood[1], 0.6);
        ell(62, 52, 1.6, 2.9, R.wood, null, 0.45, 0.85); dot(62, 52, R.wood[7], 0.8);
      });
      const leaf = (cx, cy, rx, ry, x0, y0, x1, y1) => part(() => {
        ell(cx, cy, rx, ry, R.leaf, TEX.speck, 0.2, 0.9);
        line(x0, y0, x1, y1, R.leaf[4]);
        for (let i = 1; i < 4; i++) {
          const u = x0 + (x1 - x0) * i / 4, v = y0 + (y1 - y0) * i / 4;
          line(u, v, u + 1.6, v - 1.6, R.leaf[13]); line(u, v, u + 1.6, v + 1, R.leaf[6]);
        }
      });
      leaf(57, 46, 5, 3, 53, 48, 61, 45);
      part(() => { seg(9, 52, 9, 49, 0.6, 0.6, R.leaf); });
      leaf(10, 47, 4.2, 2.7, 7, 48, 13, 46);
    });
    // 足
    const y = hop;
    const f1 = step ? -3 : 0, f2 = step ? 0 : -3;
    seg(30 + x, 43 + y, 28 + x + f1, 49 + y - (step ? 1 : 0), 1.2, 0.9, R.orange, null, 0.3, 1);
    seg(38 + x, 43 + y, 37 + x + f2, 49 + y - (step ? 0 : 1), 1.2, 0.9, R.orange, null, 0.2, 0.9);
    for (const [fx0, fy] of [[29 + x + f1, 50 + y - (step ? 1 : 0)], [38 + x + f2, 50 + y - (step ? 0 : 1)]]) {
      line(fx0 - 3, fy, fx0 + 3, fy, R.orange[7], 2);
      line(fx0 - 3, fy, fx0 - 3.6, fy + 0.8, R.orange[4]); line(fx0 + 3, fy, fx0 + 3.6, fy + 0.8, R.orange[4]);
    }
    // 尾
    part(() => {
      poly([[25 + x, 34 + y], [11 + x, 36 + y], [8.5 + x, 38 + y], [11 + x, 39 + y], [10 + x, 42 + y], [26 + x, 42 + y]], vg(34 + y, 42 + y, R.dark, TEX.fur, 0.6, 0.15));
      for (const d of [36.6, 38.8, 40.6]) line(11 + x, d + y, 25 + x, d - 0.8 + y, R.dark[11]);
    });
    const feathers = (p) => part(() => {
      poly(p.map(q => [q[0] + x, q[1] + y]), vg(9 + y, 32 + y, R.dark, TEX.fur, 0.65, 0.28));
      line(21 + x, 12 + y, 32 + x, 28 + y, R.dark[15]);
      line(23 + x, 12 + y, 34 + x, 25 + y, R.dark[12]); line(21 + x, 15 + y, 30 + x, 29 + y, R.dark[11]);
      line(28 + x, 14 + y, 35 + x, 27 + y, R.dark[13]);
    });
    if (snap) feathers([[30, 30], [23, 16], [19, 9], [24, 11.6], [27, 12.4], [30, 15], [33, 16], [36, 31]]);
    // 胴
    part(() => {
      ell(34 + x, 35 + y + bob, 13, 10.5, R.dark, TEX.fur, 0.1, 0.78);
      ell(37 + x, 41 + y + bob, 7, 3.5, R.dark, TEX.fur, 0.25, 0.6);
      curve([[26 + x, 30 + y + bob], [31 + x, 27 + y + bob], [37 + x, 27 + y + bob]], R.blue[5], 2);
      for (let i = 0; i < 5; i++) line(32 + x + i * 2.4, 42 + y + bob, 31 + x + i * 2.4, 43.6 + y + bob, R.dark[13]);
    });
    // 頭
    part(() => {
      ell(43 + x, 24 + y + bob, 10, 9.5, R.red, TEX.fur, 0.1, 0.95);
      ell(45 + x, 29 + y + bob, 6, 3.6, R.dark, TEX.fur, 0.1, 0.6);
      poly([[35 + x, 27 + y + bob], [40 + x, 32 + y + bob], [47 + x, 32 + y + bob], [36 + x, 34 + y + bob]], tone(R.dark, 0.25, TEX.fur));
      curve([[37 + x, 19 + y + bob], [40 + x, 16 + y + bob], [44 + x, 15.6 + y + bob]], R.red[16], 2);
    });
    part(() => {
      poly([[51 + x, 23 + y + bob], [59 + x, 26 + y + bob], [52 + x, 29 + y + bob]], vg(23 + y + bob, 29 + y + bob, R.gold, null, 0.95, 0.4));
      line(52 + x, 26 + y + bob, 58 + x, 26 + y + bob, R.gold[4]);
      line(53 + x, 24.2 + y + bob, 56 + x, 25.2 + y + bob, R.gold[17]);
    });
    ell(47 + x, 23 + y + bob, 3.3, 3.3, R.cream, null, 0.6, 1);
    ell(47.5 + x, 23 + y + bob, 1.9, 2.1, R.dark, null, 0, 0.35);
    dot(46.8 + x, 22 + y + bob, R.cream[17], 0.55);
    // 翼
    if (snap) {
      part(() => {
        poly([[33 + x, 33 + y], [14 + x, 16 + y], [17 + x, 21 + y], [15 + x, 25 + y], [19 + x, 27 + y], [22 + x, 33 + y], [34 + x, 40 + y]], vg(16 + y, 40 + y, R.dark, TEX.fur, 0.75, 0.3));
        line(16 + x, 18 + y, 32 + x, 34 + y, R.dark[16]); line(16 + x, 23 + y, 30 + x, 34 + y, R.dark[13]);
        line(19 + x, 28 + y, 31 + x, 37 + y, R.dark[12]);
      });
    } else {
      part(() => {
        poly([[28 + x, 30 + y + bob], [40 + x, 32 + y + bob], [36 + x, 40 + y + bob], [28 + x, 41 + y + bob], [20 + x, 42 + y + bob]], vg(30 + y + bob, 42 + y + bob, R.dark, TEX.fur, 0.72, 0.3));
        line(29 + x, 32 + y + bob, 37 + x, 33 + y + bob, R.dark[16]);
        line(26 + x, 36 + y + bob, 36 + x, 35.4 + y + bob, R.dark[12]);
        line(23 + x, 40 + y + bob, 34 + x, 37.6 + y + bob, R.dark[2]);
      });
    }
    fx(() => {
      if (snap) {
        const px = 25 + x, py = 6 + y;
        spark(px, py + 1, f % 2 ? 2.4 : 3.4, R.gold[10], R.gold[16]);
        mote(px + 8, py + 2, 0.7, R.gold[11]); mote(px - 8, py + 5, 0.7, R.gold[11]); mote(px + 10, py + 5, 0.7, R.gold[11]);
      }
      if (slide) {
        for (let k = 0; k < 3; k++) {
          const len = 3 + (f + k * 3) % 4;
          line(55 + x, 35 + k * 4, 55 + x + len, 35 + k * 4, R.steel[10], 2);
        }
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return manakin_hi;
},
function(){
const punch_card_reader_hi = (() => {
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
    const k = f % 16;
    const holes = (ox, oy, rows, seed, limit) => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 6; c++) {
          if ((c * 5 + r * 3 + seed) % 7 < 3 && oy + r * 3 < limit) {
            rect(ox + c * 3, oy + r * 3, 1.2, 1.9, tone(R.wood, 0.18));
            line(ox + c * 3 - 0.4, oy + r * 3 + 1.6, ox + c * 3 + 0.6, oy + r * 3 + 1.6, R.cream[16]);
          }
        }
      }
    };
    still("body", () => {
      part(() => {
        poly([[11, 31], [57, 31], [61, 37], [7, 37]], vg(31, 37, R.steel, TEX.metal, 0.9, 0.68));
        rect(7, 37, 55, 22, vg(37, 59, R.steel, TEX.speck, 0.68, 0.34));
        line(7, 37, 61.4, 37, R.steel[16], 2);
        line(7, 57, 61.4, 57, R.steel[4]);
        rect(10, 59, 6, 4, R.dark, TEX.metal); rect(53, 59, 6, 4, R.dark, TEX.metal);
        for (const [x, y] of [[9, 39.5], [59.5, 39.5], [9, 55], [59.5, 55]]) { dot(x, y, R.steel[15], 0.7); line(x - 0.4, y - 0.4, x + 0.4, y + 0.4, R.steel[3]); }
      });
      rect(15, 32, 30, 3, tone(R.dark, 0.06));
    });
    // 吸い込まれるカード
    const cy = 10 + Math.round(k * 23 / 15);
    part(() => {
      poly([[18, cy], [39, cy], [42, cy + 3], [42, 33], [18, 33]].map(q => [q[0], Math.min(q[1], 33)]), P(R.gold, (x, y) => 0.98 - (y - cy) * 0.012 - (x - 18) * 0.005, TEX.paper));
      holes(21, cy + 3, 6, Math.floor(f / 16), 32);
      for (let x = 20; x < 40; x += 3) if (cy + 1 < 32) line(x, cy + 1, x + 1, cy + 1, R.red[9]);
    });
    still("front", () => {
      rect(14, 34, 32, 1.4, tone(R.dark, 0.55, TEX.metal));
      line(14, 33.6, 45.6, 33.6, R.steel[16]);
      // 給紙のカード束
      part(() => {
        for (let i = 0; i < 4; i++) {
          rect(48, 28 - i * 3, 14, 3, tone(R.gold, i % 2 ? 0.7 : 0.82, TEX.paper));
          line(48, 30 - i * 3 + 0.4, 61.4, 30 - i * 3 + 0.4, R.wood[8]);
          line(48, 28 - i * 3, 61.4, 28 - i * 3, R.gold[16]);
        }
        poly([[48, 19], [51, 15], [62, 15], [62, 19]], tone(R.cream, 0.75, TEX.paper));
        rect(52, 16, 2, 2, tone(R.wood, 0.18)); rect(57, 17, 2, 1.1, tone(R.wood, 0.18)); rect(55, 16, 1, 1.2, tone(R.wood, 0.18));
      });
      part(() => {
        rect(46, 24, 3, 10, cyl(45.5, 48.5, R.steel, TEX.metal));
        rect(60, 24, 3, 10, cyl(59.5, 62.5, R.steel, TEX.metal));
        rect(46, 30, 17, 3, vg(30, 33, R.steel, TEX.metal, 0.85, 0.45));
      });
      // 操作パネル
      part(() => {
        rect(11, 41, 32, 9, tone(R.steel, 0.2, TEX.metal));
        rect(12, 42, 30, 7, tone(R.dark, 0.32, TEX.soft));
      });
      // 通風口
      for (let i = 0; i < 5; i++) { rect(12, 51 + i * 2, 18, 1, tone(R.dark, 0.3)); line(12, 52 + i * 2, 29.4, 52 + i * 2, R.steel[13]); }
      part(() => {
        ell(52, 46, 5.2, 5.2, R.steel, TEX.metal);
        ell(52, 46, 3.8, 3.8, R.cream, null, 0.55, 0.95);
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(52 + Math.cos(a) * 2.8, 46 + Math.sin(a) * 2.8, 52 + Math.cos(a) * 3.4, 46 + Math.sin(a) * 3.4, R.dark[7]); }
      });
    });
    const lit = Math.floor(f / 4) % 4;
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 8, on = i === lit, m = [R.red, R.gold, R.leaf, R.blue][i];
      ell(x, 45, 2.7, 2.7, R.steel, null, 0.1, 0.8);
      ell(x, 45, 2, 2, m, null, on ? 0.55 : 0.1, on ? 1 : 0.4);
      dot(x - 0.6, 44.4, on ? R.cream[17] : m[9], 0.5);
    }
    line(52, 46, 52 + Math.cos(t) * 3, 46 + Math.sin(t) * 3, R.red[8], 2);
    dot(52, 46, R.dark[3], 0.8);
    part(() => {
      rect(34, 52, 8, 4, vg(52, 56, R.red, null, k < 8 ? 0.8 : 0.45, k < 8 ? 0.45 : 0.2));
      line(34, 52, 41.4, 52, R.red[14]);
    });
    part(() => {
      rect(45, 53, 13, 3, tone(R.dark, 0.25));
      const w = 4 + Math.round(k / 2);
      for (let i = 0; i < w; i++) rect(46 + i, 54, 0.8, 1.2, tone(R.leaf, 0.82));
    });
    fx(() => {
      for (let i = 0; i < 4; i++) {
        if (i !== lit) continue;
        const x = 16 + i * 8, c = [R.red, R.gold, R.leaf, R.blue][i][13];
        line(x - 3.8, 45, x - 3, 45, c, 2); line(x + 3, 45, x + 3.8, 45, c, 2);
        line(x, 41.2, x, 42, c, 2); line(x, 48, x, 48.8, c, 2);
      }
      if (k > 12) spark(30, 30, 1.8, R.gold[13]);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return punch_card_reader_hi;
},
function(){
const barn_loft_hi = (() => {
  const SIZE = 74, PX = 1, PY = 1;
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
    still("barn", () => {
      // 板壁
      part(() => {
        poly([[5, 20], [36, 5], [66, 20], [66, 66], [5, 66]], (lx, ly, x, y) => {
          const n = Math.floor(lx / 6), u = lx / 6 - n;
          const v = (n % 2 ? 0.24 : 0.17) + (u < 0.16 ? -0.14 : u > 0.82 ? 0.08 : 0) - (ly - 40) * 0.0015;
          return pick(R.wood, v + TEX.vgrain(x, y) * 0.6, x, y);
        });
        for (let x = 9; x < 66; x += 6) { dot(x, 24 + (x % 4), R.dark[2], 0.5); dot(x, 45, R.dark[2], 0.5); }
      });
      // 窓枠と空
      part(() => {
        rect(43, 20, 16, 17, R.wood, TEX.grain);
        rect(45, 22, 12, 13, vg(22, 35, R.blue, TEX.soft, 0.74, 0.98));
        ell(54, 25, 2.2, 2.2, R.gold, null, 0.75, 1);
        ell(48, 32, 2.8, 1.4, R.cream, null, 0.7, 1); ell(50.6, 32.6, 2.4, 1.1, R.cream, null, 0.7, 1);
      });
      part(() => { rect(50, 22, 1.6, 13, R.wood, TEX.vgrain); rect(45, 28, 12, 1.4, R.wood, TEX.grain); }, false);
      // 光の帯
      poly([[45, 36], [57, 36], [38, 62], [12, 62]], (lx, ly, x, y) => (x + y) % 2 ? 0 : pick(R.gold, 0.35, x, y));
      poly([[48, 36], [54, 36], [31, 62], [19, 62]], (lx, ly, x, y) => (x + y) % 2 ? 0 : pick(R.gold, 0.55, x, y));
      // 梁と柱
      part(() => {
        seg(7, 21, 36, 7, 2.6, 2.6, R.wood, TEX.grain, 0.2, 0.85); seg(36, 7, 64, 21, 2.6, 2.6, R.wood, TEX.grain, 0.15, 0.75);
        line(8, 19, 36, 5.8, R.wood[13]); line(36, 5.8, 64, 19, R.wood[11]);
      });
      part(() => { rect(5, 39, 62, 4, vg(39, 43, R.wood, TEX.grain, 0.72, 0.3)); line(5, 39, 66.4, 39, R.wood[14]); });
      part(() => {
        rect(9, 19, 5, 47, cyl(8.5, 13.5, R.wood, TEX.vgrain));
        rect(60, 19, 5, 47, cyl(59.5, 64.5, R.wood, TEX.vgrain));
        curve([[11, 46], [11.6, 50], [10.8, 55]], R.wood[2]); curve([[62, 24], [62.6, 30], [61.8, 34]], R.wood[2]);
      });
      part(() => {
        rect(34, 10, 4, 12, cyl(33.5, 37.5, R.wood, TEX.vgrain));
        seg(36, 21, 28, 13, 1.3, 1.3, R.wood, TEX.grain); seg(36, 21, 44, 13, 1.3, 1.3, R.wood, TEX.grain, 0.1, 0.8);
      });
      for (const [x, y] of [[11, 41], [62, 41], [36, 11], [36, 19]]) { dot(x, y, R.dark[3], 0.8); dot(x - 0.2, y - 0.2, R.steel[10], 0.35); }
      // 床
      part(() => {
        rect(5, 61, 62, 6, vg(61, 67, R.wood, TEX.grain, 0.55, 0.22));
        for (let x = 12; x < 64; x += 11) line(x, 61.6, x, 66.4, R.wood[1]);
      });
      // 干し草
      part(() => {
        const hay = (lx, ly, x, y) => pick(R.gold, 0.78 - (ly - 46) * 0.022 - Math.abs(lx - 28) * 0.004 + nz(x * 2 + y, y >> 1) * 0.35, x, y);
        ell(24, 56, 15, 11, hay); ell(42, 58, 17, 10, hay); ell(33, 52, 10, 8, hay);
        rect(15, 57, 43, 8, hay);
        for (let i = 0; i < 130; i++) {
          const x = 13 + (i * 17) % 44 + (i % 5) * 0.3, y = 48 + (i * 11) % 16 + (i % 3) * 0.4;
          const c = [R.gold[14], R.gold[5], R.gold[12], R.gold[16], R.wood[10]][i % 5];
          if (y < 56 && (x < 17 || x > 50)) continue;
          line(x, y, x + (i % 2 ? 2.6 : -2.6), y + (i % 3) - 1.2, c);
        }
      });
    });
    // 梁の上の猫と、垂れて揺れる尾
    part(() => {
      let px = 18, py = 37;
      for (let i = 1; i <= 8; i++) {
        const nx = 18 - Math.min(i, 3) * 1.2 + Math.sin(t - i * 0.35) * i * 0.6;
        const ny = 37 + i * 1.9;
        seg(px, py, nx, ny, 1.9, 1.8, i > 6 ? R.cream : R.orange, TEX.fur, i % 3 === 0 ? 0.1 : 0.3, i % 3 === 0 ? 0.6 : 0.95);
        px = nx; py = ny;
      }
    });
    part(() => {
      ell(23, 35, 7.5, 4.5, R.orange, TEX.fur, 0.25, 0.95);
      for (const x of [20, 24]) curve([[x + 1, 31], [x + 0.4, 32.6], [x, 34.4]], R.orange[5], 2);
    });
    part(() => {
      ell(30, 32, 5, 4.4, R.orange, TEX.fur, 0.3, 0.95);
      poly([[26, 30], [26, 25], [30, 28]], R.orange, TEX.fur);
      poly([[31, 28], [35, 25], [34, 31]], R.orange, TEX.fur);
      poly([[26.8, 28.6], [26.9, 26.6], [28.6, 27.8]], tone(R.pink, 0.65));
      poly([[32.6, 27.8], [34.1, 26.6], [33.6, 29]], tone(R.pink, 0.55));
      line(30, 28, 30, 29.6, R.orange[5]); line(28.6, 28.4, 29, 29.4, R.orange[5]); line(31.4, 28.4, 31, 29.4, R.orange[5]);
    });
    if (f > 38 && f < 42) { line(27.2, 32, 29, 32, R.wood[2]); line(31.4, 32, 33.2, 32, R.wood[2]); }
    else {
      for (const x of [28.2, 32.2]) { ell(x, 31.8, 0.9, 1.2, R.dark, null, 0, 0.25); dot(x - 0.25, 31.3, R.cream[17], 0.3); }
    }
    ell(30.2, 33.7, 0.7, 0.5, R.pink);
    curve([[29, 35], [30.2, 34.4], [31.4, 35]], R.orange[4]);
    line(27, 33.6, 23.8, 33, R.cream[13]); line(33.4, 33.6, 36.6, 33, R.cream[13]);
    for (const x of [27, 31]) part(() => { ell(x, 39, 1.9, 1.3, R.cream, TEX.fur, 0.5, 1); });
    // 舞う藁くず
    fx(() => {
      const s = Math.sin(t);
      for (let i = 0; i < 12; i++) {
        const p = ((f + i * 12) % 48) / 48;
        const x = 47 - p * 24 + (i * 7) % 11 - 5 + Math.sin(t * 2 + i) * 2;
        const y = 30 + p * 22 + (i % 3) * 2;
        line(x, y, x + 0.9, y - (s > 0 ? 0.6 : 0.1), i % 2 ? R.gold[15] : R.cream[16], i % 3 ? 1 : 2);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return barn_loft_hi;
}
]);
